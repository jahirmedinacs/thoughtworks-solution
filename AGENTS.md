# AGENTS.md

Test automation suite for MarsAir (Thoughtworks QA exercise), in TypeScript with Playwright, run through mise and containers. This file is the routing table for coding agents; the rules live in `.specify/memory/constitution.md`, which wins over anything here.

## Before you change anything

1. Read `.specify/memory/constitution.md`, then `docs/architecture.md` for the design and `docs/decisions.md` for why.
2. Read the feature you are touching. Features 001-005 describe MarsAir (`spec.md`, `interpretation.md`, `cases/`); 101 and up describe the suite itself (`spec.md`, `plan.md`, `tasks.md`). Wiring the page layer starts at `specs/102-e2e-wiring/tasks.md`.
3. Find code through the layer map below and the path aliases in `tsconfig.json`. Open a file before you reference a symbol from it; never invent a path, method or fixture.
4. A new path that the feature's plan does not list means updating that plan in the same change.

## Commands

| Need | Command |
| --- | --- |
| Install tools, then libraries | `mise install`, then `mise run deps` |
| Check the toolchain | `mise run doctor` |
| See every task | `mise tasks ls` |
| Type-check | `mise run check:types` |
| Traceability gate | `mise run check:trace` |
| List the tests a run would collect | `mise run test:list` (honours `TEST_SEED`, `TEST_TODAY`, `PICK_ALL`) |
| Regenerate the promo-code dataset | `mise run data:promo` |
| Virtual Docker network up / sanity check / fresh reset | `mise run net:up`, `mise run net:check`, `mise run container:nuke` |
| Blank-state container demo (keeps Allure history) / full nuke-and-rebuild demo | `mise run demo`, `mise run demo:clean` |
| Generate / open Allure 3 report | `mise run report:allure`, `mise run report:open` |
| Publish the Allure report to `gh-pages`, partial T126 (dry run first) | `mise run report:publish -- --dry-run`, `mise run report:publish` |
| Fast checks after an edit | `mise run agent:check` |
| Gate before a commit | `mise run pre-commit` |
| Sync rendered MCP/agent configs | `mise run agent:sync` |
| Local headed Playwright MCP (no Docker) | `mise run agent:mcp` (pass flags after `--`, e.g. `-- --headless`) |
| Session-start context & handoff status | `mise run agent:context` |
| Spec Kit | `mise run agent:specify -- <args>` |

A task that prints `is planned: specs/101-toolchain/tasks.md T<nnn>` is not built yet. Do not work around it; build that task or leave it.

## Layer map

| Layer | Path | Alias | May import |
| --- | --- | --- | --- |
| Tests | `tests/` | | fixtures, data, domain |
| Composition roots: `base.ts` (engine), `e2e.ts` (MarsAir, extends `base.ts`) | `src/fixtures/` | `@fixtures/*` | everything below |
| Flows (act, never assert) | `src/flows/` | `@flows/*` | capability interfaces, domain, core |
| Queries (read, never act) | `src/queries/` | `@queries/*` | capability interfaces, domain, core |
| Capabilities (pages, components, HTTP) | `src/capabilities/` | `@capabilities/*` | domain, core |
| Test data, builders, samplers | `src/data/` | `@data/*` | domain |
| Oracles, value objects, rules | `src/domain/` | `@domain/*` | nothing |
| Kernel (`@step`, evidence port, known-defect names) | `src/core/` | `@core/*` | nothing |
| Config, projects, reporters | `src/platform/` | `@platform/*` | core |

Specs depend only on the shapes in `src/fixtures/contracts.ts`.

Each file also belongs to a side, the engine or the target app (MarsAir); `docs/decisions.md` (D21) lists both sides file by file.

## Rules that fail the build

- Changing or removing an existing `expect` without changing its baseline case.
- A test without its case tag, a case tag that names no case, or a missing `@assumption-<ID>` tag.
- `test.fail()` in a spec file: a known defect goes in `src/data/known-defects.ts` with its bug ID.
- An import that points up the layer map.
- An engine file importing a target-app file (D21).
- A script in `tools/` importing anything in `src/` other than `src/domain/*` and `src/data/random.ts`, or `allurerc.mjs` importing anything other than `src/core/*` and `src/platform/allure-known-issues.ts`: plain Node does not resolve the aliases.
- Importing `test` or `expect` from `@playwright/test` anywhere but `src/fixtures/base.ts`; types and config helpers are fine.
- Locators outside `src/capabilities`, raw CSS or XPath, fixed waits.
- `process.env` read anywhere in `src/` except `src/platform/config.ts`.

## Never

- Submit the application's "Report an issue" form, from a test or by hand through a tool.
- Edit generated files: `src/data/promo-codes.dataset.json`, `mise.lock`, `.mise/locks/`, `.agents/repo-map.md`, `.mcp.json`, `.vscode/mcp.json`, `.claude/settings.json`, `package-lock.json` by hand, anything under `reports/`.
- Set `TEST_SEED` or `TEST_TODAY` in mise config.
- Weaken a test to make it pass; register it as a known defect instead.
- Change a spec file or a domain oracle to make wiring work: `src/fixtures/contracts.ts` is the boundary.
- Record a decision anywhere but `docs/decisions.md`.
- Sign or author a git commit as an agent, or add an agent as a co-author (`Co-authored-by` or similar trailer).

## Harness status

Built: this file, the constitution, the mise tasks above, the full static gate (`check:types`, `check:lint`, `check:arch`, `check:unused`, `check:trace`, `check:assertions`, `check:harness`, `ci:static`, `agent:check`, `pre-commit`), the committed Tree-sitter repo map `.agents/repo-map.md` (`agent:map`, settings in `repomix.config.json`), rendered Playwright MCP configs (`.agents/mcp.json` → `.mcp.json`, `.vscode/mcp.json`, `.claude/settings.json` via `agent:sync`), local headed Playwright MCP (`agent:mcp`), session-start context (`agent:context`), the container runner & network (`net:up`, `net:check`, `container:nuke`, `image:build`, `test:quick`), the wired E2E page layer (`specs/102-e2e-wiring` T201–T212), and the known-defects registry with its logged bug IDs (T213) and its Allure view, where a known defect shows as failed with its bug, severity and issue link (D13). Partially built: the publish (`report:publish`, T126, D26) is a quick export of the local Allure report to `gh-pages` that does not restore the published history first (`TODO.md`). Planned in `specs/101-toolchain/tasks.md`: the real-browser lane (T118), the guard and verify hooks (T123-T124), CI workflows (T125), report merge and the rest of the publish (T119, T126), the agents' `tools` container (T127) and the git hook (T128).
