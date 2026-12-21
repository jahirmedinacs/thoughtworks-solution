/**
 * Toolchain parity check (specs/101-toolchain, FR-006). Exits 1 on any drift.
 * Tools may read process.env; inside src/ only src/platform/config.ts may.
 */
import { existsSync, readFileSync } from 'node:fs';

type LockManifest = {
  readonly packages?: Readonly<Record<string, { readonly version?: string }>>;
  readonly version?: string;
};

const problems: string[] = [];
const readJson = (path: string): LockManifest => JSON.parse(readFileSync(path, 'utf8')) as LockManifest;

// Node: the running major must match mise.toml (on laptops mise provides it; in images the image does).
const expectedNode = process.env['EXPECTED_NODE_MAJOR'];
const runningNode = process.versions.node.split('.')[0];
if (!expectedNode) problems.push('EXPECTED_NODE_MAJOR is not set (mise.toml [env])');
else if (runningNode !== expectedNode) {
  problems.push(`Node ${process.versions.node} is running; mise.toml expects major ${expectedNode}`);
}

// Playwright: the lockfile is the source of truth; installed and image versions must equal it.
const locked: string | undefined = readJson('package-lock.json').packages?.['node_modules/@playwright/test']?.version;
const installedManifest = 'node_modules/@playwright/test/package.json';
const installed: string | undefined = existsSync(installedManifest) ? readJson(installedManifest).version : undefined;
const image = process.env['PW_VERSION']; // set inside the images by the Containerfile

if (!locked) problems.push('@playwright/test is missing from package-lock.json');
else {
  if (installed !== locked) problems.push(`@playwright/test ${installed ?? 'not installed'}; lockfile pins ${locked} (run: mise run deps)`);
  if (image && image !== locked) problems.push(`image built for Playwright ${image}; lockfile pins ${locked} (run: mise run image:build)`);
}

if (problems.length > 0) {
  console.error(`doctor found drift:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`doctor: Node ${process.versions.node}, Playwright ${locked}${image ? `, image ${image}` : ''}: all in step`);
