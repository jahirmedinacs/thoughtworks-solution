/**
 * Quick export of the local Allure 3 report to the gh-pages branch (specs/101-toolchain T126, D26).
 * Partial T126: history is not restored from gh-pages before generation yet (with T119, TODO.md).
 *
 * Engine tool (D21): publishes reports/allure-report and reports/history.jsonl exactly as they are,
 * never regenerating them (allure generate would append the run to history.jsonl again). Each publish
 * replaces gh-pages with one orphan commit, so the branch holds only the latest run's evidence while
 * trends travel in history.jsonl. The site is built in a throwaway repository under the OS temp
 * directory: the working tree, the index and the local .git are never touched.
 *
 *   node tools/publish-report.ts            # build and push (mise run report:publish)
 *   node tools/publish-report.ts --dry-run  # build and commit, print the summary, push nothing
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const REPORT_DIR = 'reports/allure-report';
const HISTORY_FILE = 'reports/history.jsonl';
const REMOTE = 'origin';
const BRANCH = 'gh-pages';
const BRANCH_REF = `refs/heads/${BRANCH}`;
const MAX_FILE_BYTES = 100 * 1024 * 1024; // GitHub rejects any file over 100 MiB
const MAX_SITE_BYTES = 1024 * 1024 * 1024; // GitHub Pages' published-site limit

function git(args: readonly string[], cwd?: string, env?: NodeJS.ProcessEnv): string {
  return execFileSync('git', args, {
    cwd,
    env: env ?? process.env,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  }).trim();
}

function gitOptional(args: readonly string[], cwd?: string): string | undefined {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return undefined;
  }
}

function fail(message: string): never {
  console.error(`report:publish: ${message}`);
  process.exit(1);
}

function mib(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}

function walk(dir: string): { readonly path: string; readonly bytes: number }[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const path = join(entry.parentPath, entry.name);
      return { path, bytes: statSync(path).size };
    });
}

/** One history entry per line; an entry is identified by its uuid, or by the whole line if it has none. */
function historyKeys(text: string): Set<string> {
  const keys = new Set<string>();
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    try {
      const entry = JSON.parse(line) as { readonly uuid?: unknown };
      keys.add(typeof entry.uuid === 'string' ? entry.uuid : line);
    } catch {
      keys.add(line);
    }
  }
  return keys;
}

function checkInputs(): void {
  if (!existsSync(join(REPORT_DIR, 'index.html'))) {
    fail(`${REPORT_DIR}/index.html not found (run: mise run report:allure)`);
  }
  if (!existsSync(HISTORY_FILE)) {
    fail(`${HISTORY_FILE} not found (run: mise run report:allure)`);
  }
  const files = walk(REPORT_DIR);
  const oversized = files.filter((f) => f.bytes > MAX_FILE_BYTES);
  if (oversized.length > 0) {
    fail(`files over GitHub's 100 MiB limit:\n${oversized.map((f) => `- ${f.path} (${mib(f.bytes)})`).join('\n')}`);
  }
  const total = files.reduce((sum, f) => sum + f.bytes, 0);
  if (total > MAX_SITE_BYTES) {
    fail(`${REPORT_DIR} is ${mib(total)}, over GitHub Pages' 1 GiB site limit`);
  }
}

/** Warns, never stops, when the published history holds runs the local one lacks (D26, TODO.md). */
function reportDroppedHistory(work: string, url: string, publishedSha: string): void {
  if (gitOptional(['fetch', '--quiet', '--depth=1', url, BRANCH_REF], work) === undefined) {
    console.warn(`report:publish: warning: could not fetch ${BRANCH} to compare histories`);
    return;
  }
  const published = gitOptional(['show', `${publishedSha}:history.jsonl`], work);
  if (published === undefined) return;
  const local = historyKeys(readFileSync(HISTORY_FILE, 'utf8'));
  const dropped = [...historyKeys(published)].filter((key) => !local.has(key));
  if (dropped.length > 0) {
    console.warn(
      `report:publish: warning: ${dropped.length} run(s) in the published history.jsonl are not in ${HISTORY_FILE}; ` +
        `they will no longer be published (git history of ${BRANCH} is replaced, D26)`,
    );
  }
}

function main(): void {
  const dryRun = process.argv.slice(2).includes('--dry-run');
  checkInputs();

  const url = gitOptional(['remote', 'get-url', REMOTE]) ?? fail(`git remote "${REMOTE}" is not configured`);
  const authorName = gitOptional(['config', 'user.name']) ?? fail('git user.name is not set');
  const authorEmail = gitOptional(['config', 'user.email']) ?? fail('git user.email is not set');
  const sourceSha = git(['rev-parse', '--short', 'HEAD']);
  const dirty = git(['status', '--porcelain']) === '' ? '' : ' (uncommitted changes)';

  const lsRemote = gitOptional(['ls-remote', url, BRANCH_REF]);
  if (lsRemote === undefined) fail(`cannot reach ${REMOTE} (${url})`);
  const publishedSha = lsRemote.split(/\s+/)[0] ?? '';

  const work = mkdtempSync(join(tmpdir(), 'report-publish-'));
  try {
    git(['init', '--quiet', '--initial-branch', BRANCH], work);
    if (publishedSha !== '') reportDroppedHistory(work, url, publishedSha);

    cpSync(REPORT_DIR, work, { recursive: true });
    cpSync(HISTORY_FILE, join(work, 'history.jsonl'));
    writeFileSync(join(work, '.nojekyll'), '');

    const env: NodeJS.ProcessEnv = {
      ...process.env,
      GIT_AUTHOR_NAME: authorName,
      GIT_AUTHOR_EMAIL: authorEmail,
      GIT_COMMITTER_NAME: authorName,
      GIT_COMMITTER_EMAIL: authorEmail,
    };
    git(['add', '--all'], work);
    const stamp = new Date().toISOString();
    git(['commit', '--quiet', '--no-verify', '-m', `report: Allure report from ${sourceSha}${dirty}, ${stamp}`], work, env);
    const commit = git(['rev-parse', '--short', 'HEAD'], work);

    const files = walk(work).filter((f) => !f.path.startsWith(join(work, '.git')));
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    const historyRuns = historyKeys(readFileSync(HISTORY_FILE, 'utf8')).size;
    console.log(
      `report:publish: built ${commit}: ${files.length} files, ${mib(total)}, ${historyRuns} run(s) in history.jsonl, ` +
        `from ${sourceSha}${dirty}`,
    );

    if (dryRun) {
      console.log(`report:publish: dry run, nothing pushed (${BRANCH} on ${REMOTE} is ${publishedSha || 'absent'})`);
      return;
    }

    // The lease fails the push if gh-pages moved since ls-remote, so two publishes never overwrite each other.
    git(['push', '--quiet', `--force-with-lease=${BRANCH_REF}:${publishedSha}`, url, `HEAD:${BRANCH_REF}`], work);
    console.log(`report:publish: pushed ${commit} to ${BRANCH} on ${REMOTE} (was ${publishedSha || 'absent'})`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

main();
