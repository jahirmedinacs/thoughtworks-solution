# Tasks: Toolchain and task orchestration with mise

**Feature**: `101-toolchain` · **Plan**: `plan.md`
A planned mise task prints its ID from this file and exits 1 until its task here is done.

## Phase 1: Foundation (done)

- [x] T101 `mise.toml`: pinned tools, `[env]`, `lockfile`, `[task_config] includes`
- [x] T102 Profiles: `mise.ci.toml`, `mise.container.toml`
- [x] T103 `deps` and `doctor` tasks; `tools/doctor.ts`
- [x] T104 `data:promo` with `sources` and `outputs` (`tasks/data.toml`)
- [x] T105 `test:list` and inner `pw:test` (`tasks/test.toml`)
- [x] T106 `check:types` and `check:trace` (`tasks/check.toml`, `tools/check-traceability.py`)
- [x] T107 `agent:specify`: Spec Kit CLI through `uvx`, pinned by `SPEC_KIT_REF`
- [x] T108 Every catalogue task declared; planned ones fail loudly with their ID

## Phase 2: Static gate

- [x] T109 `check:lint`: ESLint flat config with typescript-eslint and eslint-plugin-playwright; rule rejecting `test.fail()` without a bug ID; `no-restricted-imports` on `@playwright/test` with `importNames: ['test', 'expect']`, allowed only in `src/fixtures/base.ts`; type imports and helpers (`Page`, `Locator`, `TestStepInfo`, `APIRequestContext`, `defineConfig`, `devices`) stay allowed wherever the layer rules allow them
- [x] T110 `check:arch`: dependency-cruiser rules mirroring the layer diagram in `docs/architecture.md`, plus two rules: engine files (paths listed in D21) never import target-app files; `tools/` imports only `src/domain/*` and `src/data/random.ts`, because plain Node does not read tsconfig `paths`
- [x] T111 `check:unused`: knip
- [x] T112 `check:harness`: repo map and rendered agent files match their sources
- [x] T113 `check:assertions`: assertion integrity, comparing changed `expect` calls with changed baseline cases against the git base

## Phase 3: Containers and lanes

- [x] T132 `net:up`, `net:check` and `container:nuke` (`tasks/container.toml`, `tools/container.ts`): `CONTAINER_PREFIX` in `mise.toml` names `<prefix>-net` and `<prefix>-*` resources; sanity check verifies bridge driver, outbound access, prefix rule and zero published ports; nuke removes only `<prefix>-*` resources (D22)
- [x] T114 `image:build`: `Containerfile` stages `base`, `runner`, `farm` tagged `<CONTAINER_PREFIX>-<stage>:<PW_VERSION>`; `PW_VERSION` read from `package-lock.json`; copies the mise configuration and the tool lock as the plan's "Tool lock" section says
- [x] T115 `farm:up` and `farm:down`: `compose.yaml` (`<CONTAINER_PREFIX>-*` containers joining external `<CONTAINER_PREFIX>-net` via `net:up` and `net:check`) with `quick` and `real` profiles, no published ports
- [x] T116 `farm:versions`: print the farm's browser versions for the report
- [x] T117 `test:quick`: API plus bundled Chromium and Firefox in the runner (depends on T114, T115)
- [ ] T118 `test:real`: real Chrome, real Edge and Playwright Firefox through the farm (depends on T114, T115)

## Phase 4: Reporting

- [ ] T119 `report:merge`: merge blob reports, traceability gate, overview, Allure 3 with `history.jsonl`, evidence linkage check; fails on any `evidence-missing` annotation

## Phase 5: Agent harness

- [x] T120 `agent:map`: Tree-sitter signature map to `.agents/repo-map.md` with `sources` and `outputs`
- [x] T121 `agent:sync` and `agent:mcp`: render `.mcp.json`, `.claude/settings.json`, `.vscode/mcp.json` from `.agents/mcp.json` (`tools/agent-sync.ts`); `agent:mcp` launches local headed Chromium Playwright MCP (no Docker) with `--isolated` and `--snapshot-boxes`
- [x] T122 `agent:context`: session-start context (map freshness, active feature, task progress, last failures)
- [ ] T123 `agent:guard`: block protected paths and destructive commands before a tool call
- [ ] T124 `agent:verify`: full checks plus affected tests before the agent may finish

## Phase 6: CI

- [ ] T125 `.github/workflows/`: `ci.yml`, `nightly.yml` and the reusable `_lane.yml` call only mise tasks (`ci:merge`, `test:nightly`, `report:merge`, `report:publish`); placeholders `baselines.yml` (disabled until TC-NF-02) and `browserstack.yml` (disabled)
- [ ] T126 `report:publish` (`tools/publish-report.ts`, D26). **Partial:** quick export of the local `reports/allure-report` and `reports/history.jsonl` to `gh-pages`, never regenerating them; each publish replaces the branch with one orphan commit (latest evidence only), pushed with `--force-with-lease` so concurrent publishes fail instead of overwriting; a published history with runs missing locally is warned about, not merged (TODO.md); `--dry-run` builds and commits without pushing. **Remaining** (TODO.md): restore `history.jsonl` from `gh-pages` before `allure generate` and fail instead of warning on lost runs (with T119); publish the merged Playwright HTML and the overview (after T119); serialize in a CI concurrency group (T125)

## Phase 7: Added by the coherence review (2026-12-21)

- [ ] T127 `tools` stage in the `Containerfile` and a Compose service for coding agents (Serena, Spec Kit, Playwright MCP pointed at the farm), no secrets mounted
- [ ] T128 Git pre-commit hook: `mise generate git-pre-commit --write` running the `pre-commit` task (staged files arrive in `STAGED`); only after T109, T110 and T113, because until then the `pre-commit` task fails on purpose and would block every commit
- [ ] T129 Spike before T118: one farm opens real Chrome or real Edge as each project's `channel` asks, over `run-server`
- [ ] T130 Spike before T114: real Chrome and Edge exist for linux/arm64; if not, the farm image is amd64-only
- [ ] T131 Spike before enabling TC-NF-02: screenshots of identical steps in the farm are stable across two runs
