/**
 * Renders per-agent MCP and settings files from the single source in .agents/mcp.json
 * (specs/101-toolchain T121, D6).
 *
 * Engine tool (D21):
 *   node tools/agent-sync.ts          # write .mcp.json, .vscode/mcp.json, .claude/settings.json
 *   node tools/agent-sync.ts --check  # exit 1 if any rendered file is missing or out of sync
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

type McpServerSpec = {
  readonly command: string;
  readonly args: readonly string[];
  readonly env?: Readonly<Record<string, string>>;
};

type AgentHarnessSource = {
  readonly servers: Readonly<Record<string, McpServerSpec>>;
  readonly protectedPaths: readonly string[];
};

const SOURCE_PATH = '.agents/mcp.json';
const REPO_MAP_PATH = '.agents/repo-map.md';
const checkOnly = process.argv.includes('--check') || process.argv.includes('--check-harness');
const checkRepoMap = process.argv.includes('--check-harness');

const source = JSON.parse(readFileSync(SOURCE_PATH, 'utf8')) as AgentHarnessSource;

const vscodeServers = Object.fromEntries(
  Object.entries(source.servers).map(([name, spec]) => [name, { type: 'stdio', ...spec }]),
);

const renderedFiles: Readonly<Record<string, string>> = {
  '.mcp.json': `${JSON.stringify({ mcpServers: source.servers }, null, 2)}\n`,
  '.vscode/mcp.json': `${JSON.stringify({ servers: vscodeServers }, null, 2)}\n`,
  '.claude/settings.json': `${JSON.stringify(
    {
      enableAllProjectMcpServers: true,
      permissions: {
        deny: source.protectedPaths.flatMap((p) => [`Edit(${p})`, `Write(${p})`]),
      },
    },
    null,
    2,
  )}\n`,
};

const drifted: string[] = [];

for (const [targetPath, expected] of Object.entries(renderedFiles)) {
  const current = existsSync(targetPath) ? readFileSync(targetPath, 'utf8') : null;
  if (current === expected) continue;

  if (checkOnly) {
    drifted.push(current === null ? `${targetPath} (missing)` : `${targetPath} (out of sync with ${SOURCE_PATH})`);
  } else {
    mkdirSync(dirname(targetPath), { recursive: true });
    writeFileSync(targetPath, expected, 'utf8');
    console.log(`agent:sync: wrote ${targetPath}`);
  }
}

if (checkOnly) {
  if (checkRepoMap) {
    if (!existsSync(REPO_MAP_PATH)) {
      drifted.push(`${REPO_MAP_PATH} (missing; run: mise run agent:map)`);
    } else {
      const currentMap = readFileSync(REPO_MAP_PATH, 'utf8');
      const expectedMap = execFileSync(
        'repomix',
        [
          '--compress',
          '--style',
          'markdown',
          '--no-file-summary',
          '--quiet',
          '--include',
          'src/**/*.ts,tests/**/*.ts,tools/**/*.ts,playwright.config.ts',
          '--stdout',
        ],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
      );
      if (currentMap !== expectedMap) {
        drifted.push(`${REPO_MAP_PATH} (stale; run: mise run agent:map)`);
      }
    }
  }
  if (drifted.length > 0) {
    console.error(`check:harness failed:\n- ${drifted.join('\n- ')}`);
    process.exit(1);
  }
  console.log(
    `check:harness: ${Object.keys(renderedFiles).length} rendered agent config(s)${checkRepoMap ? ' and .agents/repo-map.md' : ''} in sync`,
  );
}
