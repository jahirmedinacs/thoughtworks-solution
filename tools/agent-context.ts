/**
 * Session-start context summary for coding agents (specs/101-toolchain T122, D5, D6, D21 Engine).
 *
 * Prints in one command (`mise run agent:context`):
 * - reading order & entry points;
 * - harness sync & Tree-sitter repo-map freshness;
 * - task completion across specs/1xx-*\/*\/tasks.md;
 * - last run's failing TC- cases from reports/results.json (if present).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

type SuiteNode = {
  readonly specs?: ReadonlyArray<{
    readonly title?: string;
    readonly tags?: readonly string[];
    readonly tests?: ReadonlyArray<{
      readonly results?: ReadonlyArray<{ readonly status?: string }>;
    }>;
  }>;
  readonly suites?: readonly SuiteNode[];
};

function checkHarnessFreshness(): string {
  const res = spawnSync('node', ['tools/agent-sync.ts', '--check-harness'], { encoding: 'utf8' });
  return res.status === 0
    ? 'in sync (.agents/repo-map.md + .mcp.json + .vscode/mcp.json + .claude/settings.json)'
    : 'STALE (run: mise run agent:sync && mise run agent:map)';
}

function summarizeSpecTasks(): string[] {
  if (!existsSync('specs')) return [];
  const dirs = readdirSync('specs').sort();
  const lines: string[] = [];
  for (const dir of dirs) {
    const tasksPath = join('specs', dir, 'tasks.md');
    if (!existsSync(tasksPath)) continue;
    const text = readFileSync(tasksPath, 'utf8');
    const done = [...text.matchAll(/^- \[x\] (T\d+)/gm)].map((m) => m[1]);
    const open = [...text.matchAll(/^- \[ \] (T\d+)/gm)].map((m) => m[1]);
    const nextHint = open.length > 0 ? `next: ${open.slice(0, 4).join(', ')}${open.length > 4 ? '…' : ''}` : 'complete';
    lines.push(`  - ${dir}: ${done.length}/${done.length + open.length} done (${nextHint})`);
  }
  return lines;
}

function summarizeLastRun(): string[] {
  const resultsPath = 'reports/results.json';
  if (!existsSync(resultsPath)) {
    return ['  - no local run recorded in reports/results.json yet'];
  }
  const report = JSON.parse(readFileSync(resultsPath, 'utf8')) as { readonly suites?: readonly SuiteNode[] };
  let passed = 0;
  let failed = 0;
  const failingCases = new Map<string, number>();

  const walk = (node: SuiteNode): void => {
    for (const spec of node.specs ?? []) {
      const tc = (spec.tags ?? []).find((t) => t.startsWith('TC-')) ?? 'untagged';
      for (const t of spec.tests ?? []) {
        const last = (t.results ?? []).at(-1);
        if (!last) continue;
        if (last.status === 'passed' || last.status === 'expected') passed++;
        else if (last.status !== 'skipped') {
          failed++;
          failingCases.set(tc, (failingCases.get(tc) ?? 0) + 1);
        }
      }
    }
    for (const child of node.suites ?? []) walk(child);
  };

  for (const s of report.suites ?? []) walk(s);
  const summary = [`  - last run (reports/results.json): ${passed} passed, ${failed} failed`];
  if (failingCases.size > 0) {
    const breakdown = [...failingCases.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([tc, count]) => `${tc}(${count})`)
      .join(', ');
    summary.push(`  - failing cases: ${breakdown}`);
  }
  return summary;
}

console.log('=== Agent Session Context ===');
console.log('Read first: AGENTS.md -> .specify/memory/constitution.md -> docs/architecture.md -> docs/decisions.md');
console.log(`Harness:    ${checkHarnessFreshness()}`);
console.log('Progress:');
for (const line of summarizeSpecTasks()) console.log(line);
console.log('Last test results:');
for (const line of summarizeLastRun()) console.log(line);
/** Counts the numbered entries of the handoff's bug-candidate list (the section titled "Bug Candidates"). */
function countBugCandidates(path: string): number | null {
  if (!existsSync(path)) return null;
  const section = readFileSync(path, 'utf8').split(/^## /m).find((s) => /^\d+\. Bug Candidates/.test(s));
  return section ? [...section.matchAll(/^\d+\. \*\*/gm)].length : null;
}

const HANDOFF = 'specs/102-e2e-wiring/exploration.md';
const candidates = countBugCandidates(HANDOFF);
console.log(
  `Active handoff: ${HANDOFF} (${candidates ?? 'no'} live bug candidates) -> T213 src/data/known-defects.ts`,
);
