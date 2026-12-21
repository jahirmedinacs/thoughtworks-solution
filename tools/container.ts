/**
 * Docker virtual network, sanity/health check, image build, farm lifecycle and scoped nuke
 * (specs/101-toolchain T114-T117, T132, D22).
 *
 * Engine tool (D21): reads CONTAINER_PREFIX from mise.toml [env] and PW_VERSION from
 * package-lock.json, and never touches Docker resources outside that prefix.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const LABEL_KEY = 'com.suite.prefix';
const PREFIX_PATTERN = /^[a-z0-9][a-z0-9_-]{1,39}$/;

type RunResult = { readonly ok: true; readonly stdout: string } | { readonly ok: false; readonly stderr: string };

type LockManifest = {
  readonly packages?: Readonly<Record<string, { readonly version?: string }>>;
};

function docker(args: readonly string[]): RunResult {
  try {
    const stdout = execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { ok: true, stdout: stdout.trim() };
  } catch (err: unknown) {
    const stderr =
      typeof err === 'object' && err !== null && 'stderr' in err && typeof err.stderr === 'string'
        ? err.stderr.trim()
        : String(err);
    return { ok: false, stderr };
  }
}

function dockerStream(args: readonly string[], env: NodeJS.ProcessEnv = process.env): number {
  const res = spawnSync('docker', args, { stdio: 'inherit', env });
  return res.status ?? 1;
}

function lines(text: string): string[] {
  return text === '' ? [] : text.split('\n').map((l) => l.trim()).filter(Boolean);
}

function readLockedPlaywrightVersion(): string {
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8')) as LockManifest;
  const version = lock.packages?.['node_modules/@playwright/test']?.version;
  if (!version) {
    console.error('@playwright/test is missing from package-lock.json');
    process.exit(1);
  }
  return version;
}

function composeEnv(prefix: string): NodeJS.ProcessEnv {
  return {
    ...process.env,
    CONTAINER_PREFIX: prefix,
    PW_VERSION: readLockedPlaywrightVersion(),
    CONTAINER_UID: String(process.getuid?.() ?? 1001),
    CONTAINER_GID: String(process.getgid?.() ?? 1001),
  };
}

function requirePrefix(): string {
  const prefix = process.env['CONTAINER_PREFIX'] ?? '';
  if (!PREFIX_PATTERN.test(prefix)) {
    console.error(
      `CONTAINER_PREFIX "${prefix}" is missing or invalid (expected lowercase alphanumeric slug in mise.toml [env])`,
    );
    process.exit(1);
  }
  const daemon = docker(['info', '--format', '{{.ServerVersion}}']);
  if (!daemon.ok) {
    console.error(`Docker daemon is not reachable:\n${daemon.stderr}`);
    process.exit(1);
  }
  return prefix;
}

type NetworkInspect = {
  readonly Name?: string;
  readonly Driver?: string;
  readonly Internal?: boolean;
  readonly Labels?: Readonly<Record<string, string>>;
  readonly Containers?: Readonly<Record<string, { readonly Name?: string }>>;
};

type ContainerInspect = {
  readonly Name?: string;
  readonly State?: { readonly Running?: boolean; readonly Health?: { readonly Status?: string } };
  readonly HostConfig?: { readonly PortBindings?: Readonly<Record<string, readonly unknown[] | null>> };
  readonly NetworkSettings?: {
    readonly Ports?: Readonly<Record<string, readonly unknown[] | null>>;
    readonly Networks?: Readonly<Record<string, unknown>>;
  };
};

function checkNetwork(prefix: string): void {
  const netName = `${prefix}-net`;
  const problems: string[] = [];

  const netRes = docker(['network', 'inspect', netName]);
  if (!netRes.ok) {
    console.error(`net:check failed:\n- network "${netName}" does not exist (run: mise run net:up)`);
    process.exit(1);
  }

  const net = (JSON.parse(netRes.stdout) as NetworkInspect[])[0];
  if (!net) {
    console.error(`net:check failed:\n- docker network inspect returned no record for "${netName}"`);
    process.exit(1);
  }

  if (net.Driver !== 'bridge') problems.push(`${netName}: driver is "${net.Driver ?? 'unknown'}", expected "bridge"`);
  if (net.Internal === true) {
    problems.push(`${netName}: Internal=true blocks outbound HTTPS to the system under test; recreate with net:up`);
  }
  if (net.Labels?.[LABEL_KEY] !== prefix) {
    problems.push(`${netName}: label ${LABEL_KEY} is "${net.Labels?.[LABEL_KEY] ?? ''}", expected "${prefix}"`);
  }

  for (const attached of Object.values(net.Containers ?? {})) {
    const cname = attached.Name ?? '';
    if (!cname.startsWith(`${prefix}-`)) {
      problems.push(`${netName}: attached container "${cname}" lacks required prefix "${prefix}-"`);
    }
  }

  const idsRes = docker(['ps', '-aq', '--filter', `name=^/${prefix}-`]);
  const ids = idsRes.ok ? lines(idsRes.stdout) : [];
  let publishedCount = 0;

  if (ids.length > 0) {
    const inspectRes = docker(['inspect', ...ids]);
    if (!inspectRes.ok) {
      problems.push(`failed to inspect ${prefix}-* containers: ${inspectRes.stderr}`);
    } else {
      const containers = JSON.parse(inspectRes.stdout) as ContainerInspect[];
      for (const c of containers) {
        const cname = (c.Name ?? '').replace(/^\//, '');
        if (!cname.startsWith(`${prefix}-`)) continue;

        const hostBindings = Object.entries(c.HostConfig?.PortBindings ?? {}).filter(
          ([, bindings]) => Array.isArray(bindings) && bindings.length > 0,
        );
        const liveBindings = Object.entries(c.NetworkSettings?.Ports ?? {}).filter(
          ([, bindings]) => Array.isArray(bindings) && bindings.length > 0,
        );
        if (hostBindings.length > 0 || liveBindings.length > 0) {
          publishedCount += Math.max(hostBindings.length, liveBindings.length);
          problems.push(`${cname}: publishes host ports (D4 forbids published ports on the suite network)`);
        }

        if (c.State?.Running) {
          const nets = Object.keys(c.NetworkSettings?.Networks ?? {});
          if (!nets.includes(netName)) {
            problems.push(`${cname}: running container is not attached to "${netName}" (attached: ${nets.join(', ') || 'none'})`);
          }
          const health = c.State.Health?.Status;
          if (health === 'unhealthy') {
            problems.push(`${cname}: container healthcheck status is "unhealthy"`);
          }
        }
      }
    }
  }

  if (problems.length > 0) {
    console.error(`net:check found issues:\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
  console.log(
    `net:check: ${netName} (bridge, outbound=ok, ${ids.length} ${prefix}-* container(s), ${publishedCount} published ports): healthy`,
  );
}

function upNetwork(prefix: string): void {
  const netName = `${prefix}-net`;
  const existing = docker(['network', 'inspect', netName]);
  if (!existing.ok) {
    const created = docker(['network', 'create', '--driver', 'bridge', '--label', `${LABEL_KEY}=${prefix}`, netName]);
    if (!created.ok) {
      console.error(`net:up failed to create "${netName}":\n${created.stderr}`);
      process.exit(1);
    }
    console.log(`net:up: created virtual network "${netName}"`);
  } else {
    console.log(`net:up: virtual network "${netName}" already exists`);
  }
  checkNetwork(prefix);
}

function buildImages(prefix: string, targets: readonly string[]): void {
  const env = composeEnv(prefix);
  const services = targets.length > 0 ? targets : ['runner', 'farm'];
  console.log(`image:build: building ${services.join(', ')} for prefix "${prefix}" (Playwright ${env['PW_VERSION']})`);
  const code = dockerStream(['compose', '--profile', 'quick', '--profile', 'real', 'build', ...services], env);
  if (code !== 0) process.exit(code);
}

function farmUp(prefix: string): void {
  upNetwork(prefix);
  const code = dockerStream(['compose', '--profile', 'real', 'up', '-d', '--wait', 'farm'], composeEnv(prefix));
  if (code !== 0) process.exit(code);
  checkNetwork(prefix);
}

function farmDown(prefix: string): void {
  const env = composeEnv(prefix);
  dockerStream(['compose', '--profile', 'real', 'stop', 'farm'], env);
  const code = dockerStream(['compose', '--profile', 'real', 'rm', '-f', 'farm'], env);
  if (code !== 0) process.exit(code);
}

function farmVersions(prefix: string): void {
  const farmName = `${prefix}-farm`;
  const script = [
    'echo "Node: $(node -v)"',
    'echo "Playwright: ${PW_VERSION}"',
    'command -v google-chrome >/dev/null && echo "Chrome: $(google-chrome --version)" || echo "Chrome: not installed"',
    'command -v microsoft-edge >/dev/null && echo "Edge: $(microsoft-edge --version)" || echo "Edge: not installed"',
    'ls -d /ms-playwright/firefox-* 2>/dev/null | head -n 1 | xargs -r basename | sed "s/^/Playwright Firefox: /"',
  ].join(' && ');
  const code = dockerStream(['exec', farmName, 'bash', '-lc', script]);
  if (code !== 0) process.exit(code);
}

function runInRunner(prefix: string, cmdArgs: readonly string[]): number {
  mkdirSync('reports', { recursive: true });
  upNetwork(prefix);
  // The image holds src/, tests/ and specs/: rebuild first so a run never tests older code than
  // the working tree (D4). Docker's layer cache keeps an unchanged build to seconds.
  buildImages(prefix, ['runner']);
  const env = composeEnv(prefix);
  const args = ['compose', '--profile', 'quick', 'run', '--rm', 'runner', ...cmdArgs];
  return dockerStream(args, env);
}

/** Allure 3 history (allurerc.mjs `historyPath`): the one file under reports/ a blank-state run keeps. */
const KEPT_REPORT_FILES = new Set(['history.jsonl']);

function runDemo(prefix: string, extraArgs: readonly string[]): void {
  mkdirSync('reports', { recursive: true });
  for (const entry of readdirSync('reports')) {
    if (!KEPT_REPORT_FILES.has(entry)) rmSync(join('reports', entry), { recursive: true, force: true });
  }
  const testCode = runInRunner(prefix, ['mise', 'run', 'pw:test', ...(extraArgs.length > 0 ? ['--', ...extraArgs] : [])]);
  spawnSync('mise', ['run', 'report:allure'], { stdio: 'inherit' });
  console.log(`demo: finished (exit ${testCode}). Open Allure report with: mise run report:open`);
  if (testCode !== 0) process.exit(testCode);
}

function runCleanDemo(prefix: string, extraArgs: readonly string[]): void {
  nukePrefix(prefix);
  upNetwork(prefix);
  buildImages(prefix, ['runner']);
  runDemo(prefix, extraArgs);
}

function nukePrefix(prefix: string): void {
  const netName = `${prefix}-net`;

  if (existsSync('compose.yaml')) {
    docker([
      'compose',
      '-p',
      prefix,
      '--profile',
      'quick',
      '--profile',
      'real',
      '--profile',
      'tools',
      'down',
      '--volumes',
      '--remove-orphans',
    ]);
  }

  // 1. Containers strictly matching ^/<prefix>- or carrying our suite label.
  const byName = docker(['ps', '-aq', '--filter', `name=^/${prefix}-`]);
  const byLabel = docker(['ps', '-aq', '--filter', `label=${LABEL_KEY}=${prefix}`]);
  const candidateIds = [...new Set([...(byName.ok ? lines(byName.stdout) : []), ...(byLabel.ok ? lines(byLabel.stdout) : [])])];
  let removedContainers = 0;
  if (candidateIds.length > 0) {
    const inspectRes = docker(['inspect', '--format', `{{.Id}}\t{{.Name}}\t{{index .Config.Labels "${LABEL_KEY}"}}`, ...candidateIds]);
    const verifiedIds = inspectRes.ok
      ? lines(inspectRes.stdout)
          .map((row) => row.split('\t'))
          .filter(([, rawName = '', lbl = '']) => rawName.replace(/^\//, '').startsWith(`${prefix}-`) || lbl === prefix)
          .map(([id = '']) => id)
          .filter(Boolean)
      : [];
    if (verifiedIds.length > 0) {
      const rm = docker(['rm', '-f', '-v', ...verifiedIds]);
      if (!rm.ok) {
        console.error(`container:nuke failed removing containers:\n${rm.stderr}`);
        process.exit(1);
      }
      removedContainers = verifiedIds.length;
    }
  }

  // 2. Virtual networks strictly matching <prefix>-net or carrying our suite label.
  const netsByLabel = docker(['network', 'ls', '-q', '--filter', `label=${LABEL_KEY}=${prefix}`]);
  const netTargets = new Set<string>(netsByLabel.ok ? lines(netsByLabel.stdout) : []);
  if (docker(['network', 'inspect', netName]).ok) netTargets.add(netName);
  let removedNetworks = 0;
  for (const target of netTargets) {
    const rmNet = docker(['network', 'rm', target]);
    if (rmNet.ok) removedNetworks++;
  }

  // 3. Volumes strictly matching <prefix>-* / <prefix>_* or carrying our suite label.
  const allVols = docker(['volume', 'ls', '--format', '{{.Name}}']);
  const volByLabel = docker(['volume', 'ls', '-q', '--filter', `label=${LABEL_KEY}=${prefix}`]);
  const volTargets = new Set<string>(volByLabel.ok ? lines(volByLabel.stdout) : []);
  if (allVols.ok) {
    for (const v of lines(allVols.stdout)) {
      if (v.startsWith(`${prefix}-`) || v.startsWith(`${prefix}_`)) volTargets.add(v);
    }
  }
  let removedVolumes = 0;
  if (volTargets.size > 0) {
    const rmVol = docker(['volume', 'rm', '-f', ...volTargets]);
    if (rmVol.ok) removedVolumes = volTargets.size;
  }

  // 4. Local images strictly tagged <prefix>-* (leaves mcr.microsoft.com/playwright cache untouched).
  const imgs = docker(['image', 'ls', '--format', '{{.Repository}}:{{.Tag}}']);
  const imgByLabel = docker(['image', 'ls', '-q', '--filter', `label=${LABEL_KEY}=${prefix}`]);
  const imgTargets = new Set<string>(imgByLabel.ok ? lines(imgByLabel.stdout) : []);
  if (imgs.ok) {
    for (const ref of lines(imgs.stdout)) {
      const repo = ref.split(':')[0] ?? '';
      if (repo === prefix || repo.startsWith(`${prefix}-`) || repo.startsWith(`${prefix}/`)) {
        imgTargets.add(ref);
      }
    }
  }
  let removedImages = 0;
  if (imgTargets.size > 0) {
    const rmImg = docker(['image', 'rm', '-f', ...imgTargets]);
    if (rmImg.ok) removedImages = imgTargets.size;
  }

  console.log(
    `container:nuke: removed ${removedContainers} container(s), ${removedNetworks} network(s), ${removedVolumes} volume(s), ${removedImages} image(s) for prefix "${prefix}"`,
  );
}

const [action, ...rest] = process.argv.slice(2);
const prefix = requirePrefix();

switch (action) {
  case 'net:up':
    upNetwork(prefix);
    break;
  case 'net:check':
    checkNetwork(prefix);
    break;
  case 'build':
    buildImages(prefix, rest);
    break;
  case 'farm:up':
    farmUp(prefix);
    break;
  case 'farm:down':
    farmDown(prefix);
    break;
  case 'farm:versions':
    farmVersions(prefix);
    break;
  case 'test:quick': {
    const code = runInRunner(prefix, ['mise', 'run', 'pw:test', ...(rest.length > 0 ? ['--', ...rest] : [])]);
    if (code !== 0) process.exit(code);
    break;
  }
  case 'demo':
    runDemo(prefix, rest);
    break;
  case 'demo:clean':
    runCleanDemo(prefix, rest);
    break;
  case 'runner:exec': {
    const code = runInRunner(prefix, rest);
    if (code !== 0) process.exit(code);
    break;
  }
  case 'nuke':
    nukePrefix(prefix);
    break;
  default:
    console.error(
      'Usage: node tools/container.ts <net:up|net:check|build|farm:up|farm:down|farm:versions|test:quick|demo|demo:clean|runner:exec|nuke>',
    );
    process.exit(1);
}
