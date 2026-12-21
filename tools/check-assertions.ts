/**
 * Assertion integrity gate (Constitution Principle I, D7, specs/101-toolchain T113).
 *
 * Engine tool (D21): changing or removing an existing `expect(...)` line in a tracked spec
 * requires changing at least one governing baseline case file under `specs/*\/cases/` in the
 * same change set.
 *
 * Usage:
 *   node tools/check-assertions.ts            # checks working tree + index against HEAD (or HEAD~1..HEAD if clean)
 *   node tools/check-assertions.ts <git-base> # checks <git-base>...HEAD (used by CI on push to main)
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function git(args: readonly string[]): string | null {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch {
    return null;
  }
}

function resolveDiffArgs(): readonly string[] {
  const explicitBase = process.argv[2] ?? process.env['ASSERTIONS_BASE'];
  if (explicitBase) return ['diff', '--unified=0', `${explicitBase}...HEAD`];

  const hasHead = git(['rev-parse', '--verify', 'HEAD']) !== null;
  if (!hasHead) return [];

  const dirty = git(['status', '--porcelain', '--', 'tests/']);
  if (dirty) return ['diff', '--unified=0', 'HEAD'];

  const hasParent = git(['rev-parse', '--verify', 'HEAD~1']) !== null;
  if (hasParent) return ['diff', '--unified=0', 'HEAD~1', 'HEAD'];

  return [];
}

function caseIdsInSpec(specPath: string, lineNumber: number): string[] {
  let content: string;
  try {
    content = readFileSync(specPath, 'utf8');
  } catch {
    return [];
  }
  const lines = content.split('\n');
  const near = new Set<string>();
  const scanUp = lines.slice(Math.max(0, lineNumber - 25), Math.min(lines.length, lineNumber + 5));
  for (const l of scanUp) {
    for (const m of l.matchAll(/\bTC-[A-Z0-9-]+\b/g)) near.add(m[0]);
  }
  if (near.size > 0) return [...near];

  const all = new Set<string>();
  for (const m of content.matchAll(/\bTC-[A-Z0-9-]+\b/g)) all.add(m[0]);
  return [...all];
}

const diffArgs = resolveDiffArgs();
if (diffArgs.length === 0) {
  console.log('check:assertions: passed (no committed spec baseline to diff against yet)');
  process.exit(0);
}

const changedFilesOut = git([...diffArgs.slice(0, 1), '--name-only', ...diffArgs.slice(2)]) ?? '';
const changedCaseIds = new Set<string>();
for (const file of changedFilesOut.split('\n')) {
  const match = file.match(/^specs\/[^/]+\/cases\/(TC-[A-Z0-9-]+)\.md$/);
  if (match?.[1]) changedCaseIds.add(match[1]);
}

const specDiff = git([...diffArgs, '--', 'tests/']) ?? '';
if (!specDiff) {
  console.log('check:assertions: passed (0 existing expect calls modified or removed)');
  process.exit(0);
}

const problems: string[] = [];
let currentFile = '';
let currentNewLine = 0;
let checkedExpects = 0;

for (const line of specDiff.split('\n')) {
  if (line.startsWith('+++ b/')) {
    currentFile = line.slice('+++ b/'.length);
    continue;
  }
  const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
  if (hunk?.[1]) {
    currentNewLine = Number(hunk[1]);
    continue;
  }
  if (line.startsWith('---') || !currentFile.endsWith('.spec.ts')) continue;

  if (line.startsWith('-') && /\bexpect\s*\(/.test(line)) {
    checkedExpects++;
    const governing = caseIdsInSpec(currentFile, currentNewLine);
    const covered = governing.some((id) => changedCaseIds.has(id));
    if (!covered) {
      const hint = governing.length > 0 ? governing.join(', ') : 'the governing baseline case';
      problems.push(
        `${currentFile}:${currentNewLine}: changed/removed expect without updating ${hint} in specs/*/cases/\n    ${line.trim()}`,
      );
    }
  } else if (line.startsWith('+') || line.startsWith(' ')) {
    currentNewLine++;
  }
}

if (problems.length > 0) {
  console.error(`check:assertions failed (Constitution Principle I / D7):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}

console.log(`check:assertions: passed (${checkedExpects} modified/removed expect call(s), all matched by baseline case updates)`);
