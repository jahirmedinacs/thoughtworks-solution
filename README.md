# MarsAir test automation suite

Automated tests for MarsAir, the Thoughtworks QA exercise application, written in TypeScript with Playwright and run through mise and containers. Every expected result comes from a written baseline case or a domain oracle, and every test traces back to a user story.

**Status:** the design is complete and the E2E suite is wired (`specs/102-e2e-wiring` T201–T212) with the full static gate (`mise run ci:static`), local headed Playwright MCP (`mise run agent:mcp`), and container runner (`thoughtworks-runner` on `thoughtworks-net`). The live runs are triaged (`T213`): 10 bugs, logged in MarsAir's tracker as MARSAIR-1 to MARSAIR-10 (`specs/102-e2e-wiring/exploration.md` §9–§10), and every failing test is registered in `src/data/known-defects.ts`, so the full every-row run is green: 448 tests, 168 passed, 280 known defects, 0 failures. Report publishing is partially built: the Allure report publishes to `gh-pages` on demand as a quick export (`mise run report:publish`, T126, D26), without restoring the published history first (`TODO.md`). Remaining: report merge, the rest of the publish and CI workflows.

## Quick start

You need mise and Git; containers (Docker or Podman) come in later with the images.

```sh
mise trust && mise install   # pinned tools; the first install writes mise.lock and .mise/locks/, commit both
mise run deps                # libraries exactly as package-lock.json pins them
mise run doctor              # checks Node and Playwright versions are in step
mise run test:list           # lists the tests a run would collect, no browsers needed
mise run check:types         # strict type check of src, tools and tests
mise run check:trace         # every case has tests, every test names a real case
mise tasks ls                # all 38 visible tasks, each with a one-line description
```

Replay any run exactly: `TEST_SEED=<seed> TEST_TODAY=<yyyy-mm-dd> mise run test:list`. Run every dataset row instead of a sample: `PICK_ALL=1`.

## Tasks

Every action is a mise task (`mise run <task>`; `mise tasks ls` prints the same list). A task marked "planned" fails loudly with the plan ID that builds it.

- **Setup**
    - `deps`: install the libraries exactly as `package-lock.json` pins them.
    - `doctor`: check toolchain parity (Node major, installed Playwright and image Playwright against the lockfile).
- **Static checks**
    - `check:types`: strict type check of `src`, `tools` and `tests`.
    - `check:lint`: ESLint with typescript-eslint and eslint-plugin-playwright.
    - `check:arch`: layer and engine/target-app rules with dependency-cruiser.
    - `check:unused`: unused files and exports with knip.
    - `check:trace`: every case has tests, every test tag names a case, assumption tags match.
    - `check:assertions`: a changed or removed `expect` needs a changed baseline case.
    - `check:harness`: the repo map and rendered agent files match their sources.
    - `ci:static`: every `check:*` task.
    - `pre-commit`: fast agent checks, traceability and assertion integrity; the git hook that runs it is planned (101 T128).
- **Tests**
    - `test:list`: list the tests a run would collect, no browsers needed (honours `TEST_SEED`, `TEST_TODAY`, `PICK_ALL`).
    - `test:quick`: bundled Chromium and Firefox in the runner container; rebuilds the runner image first, so it never tests stale code. Pass Playwright flags after `--`, e.g. `-- --grep @TC-US1-08`.
    - `test:real`: real Chrome, real Edge and Playwright Firefox through the farm (planned, 101 T118).
    - `test:nightly`: every dataset row (`PICK_ALL=1`) on the real-browser lane (needs `test:real`).
    - `demo`: blank-state run in the runner container: clears `reports/` except the Allure history (`history.jsonl`), runs the quick lane and builds the Allure report.
    - `demo:clean`: removes every `<CONTAINER_PREFIX>-*` Docker resource, rebuilds the runner, then runs `demo`.
- **Containers and network**
    - `net:up`, `net:check`: create and health-check the isolated `<CONTAINER_PREFIX>-net` bridge (outbound access, prefix rule, zero published ports).
    - `image:build`: build the runner and farm images (`-- runner` builds one).
    - `farm:up`, `farm:down`, `farm:versions`: start, stop and report the browser farm.
    - `container:nuke`: remove every `<CONTAINER_PREFIX>-*` container, volume, image and the network.
- **Reports**
    - `report:allure`: generate the Allure 3 report from `reports/allure-results` and print evidence parity.
    - `report:open`: generate and open the Allure report on `127.0.0.1`.
    - `report:merge`: merge shard results, traceability, Allure and evidence linkage (planned, 101 T119).
    - `report:publish`: partially built (101 T126, D26): publish the local Allure report and `history.jsonl` to `gh-pages` as one fresh commit, latest run only; `-- --dry-run` builds it without pushing. It never regenerates the report, so run `report:allure` first. History restore and the Playwright HTML wait for `T119` (`TODO.md`).
    - `ci:merge`: the merge-to-main pipeline: static gate, images, quick lane, report (stops at `report:merge` until 101 T119).
- **Data**
    - `data:promo`: regenerate the promotional-code dataset (deterministic, self-checked).
- **Coding agents**
    - `agent:context`: session-start summary (harness sync, task progress, last results, handoff).
    - `agent:check`: fast checks after an edit (types, lint, layer rules).
    - `agent:map`: regenerate `.agents/repo-map.md` (settings in `repomix.config.json`).
    - `agent:sync`: render the MCP and agent configs from `.agents/mcp.json`.
    - `agent:mcp`: local headed Playwright MCP, no Docker (see below).
    - `agent:specify`: the Spec Kit CLI, pinned by `SPEC_KIT_REF`.
    - `agent:guard`, `agent:verify`: tool-call guard and finish gate for agents (planned, 101 T123 and T124).

## Playwright MCP (local element exploration, no Docker)

Playwright MCP (`@playwright/mcp`, pinned in `package.json`) lets you and coding agents inspect live ARIA roles, accessible names and viewport-relative CSS bounding boxes (`--snapshot-boxes`) in a **headed** local Chromium window without starting Docker.

- **One-time host browser install:** `mise exec -- npx playwright install chromium` (containers already bundle browsers; only local headed MCP needs a host Chromium binary).
- **Automatic IDE / agent connection:** `.agents/mcp.json` is the single source of truth; `mise run agent:sync` renders `.mcp.json` (Claude Code / generic MCP clients), `.vscode/mcp.json` (VS Code / Copilot / Antigravity) and `.claude/settings.json`. Each client starts the `playwright` MCP server by running `mise run -q agent:mcp`.
- **Direct CLI launch:** `mise run agent:mcp` (headed Chromium at `1280x720`, `--isolated` in-memory profile, screenshots saved under `reports/mcp/`). Override options cleanly after `--`, e.g. `mise run agent:mcp -- --headless` or `mise run agent:mcp -- --viewport-size 390x844`.
- **Safety rule (Constitution Principle X):** you may open the "Report an issue" page to inspect its structure, never submit its form.

## What to read first

- **People new to the repository:** this file, then `docs/architecture.md` (the design), then `docs/decisions.md` (why it is this way).
- **Coding agents:** `AGENTS.md`, then `.specify/memory/constitution.md`, then the feature's `spec.md`, `plan.md` and `tasks.md`.
- **Anyone reviewing test scope:** a feature's `spec.md` (the story as written), then its `interpretation.md` (how ambiguities are read), then its `cases/`.

## Directory tree

Every path below exists unless it says "planned", in which case it names the task that creates it.

- `README.md`: this file.
- `TODO.md`: post-submission SOLID, KISS, POM and CQS refinements and planned backlog, parked to avoid scope creep.
- `AGENTS.md`: routing table for coding agents: reading order, commands, layer map, rules that fail the build.
- `.specify/memory/constitution.md`: the ten principles every change must follow; outranks every other document.
- `docs/`
    - `architecture.md`: the target design. A Claude Doc mirrors it; this copy is canonical.
    - `decisions.md`: decisions D1 to D26 with dates and rationale; the only decision record.
    - `submission.qmd`, `submission.pdf`: the submission report (index, approach, issues logged, decisions and questions for the stakeholder, all 35 test cases, results, cross-functional scope, the architecture of the suite and its tooling with three diagrams, how to run it, limits, AI usage, naming conventions and a glossary); rebuild the PDF with `quarto render docs/submission.qmd`.
- `specs/`: Spec Kit features. 001 to 005 describe MarsAir; 101 and up describe the suite itself.
    - `001-search-flow/`: Story 1, basic search.
        - `spec.md`: the story and its criteria S1 to S5, as written.
        - `interpretation.md`: the schedule model, assumptions B1 to B8 (B1 to B7 shared with Story 4; B8 makes the seats message binding text, D25), questions for the stakeholder.
        - `cases/`: TC-US1-01 to TC-US1-08, one file each.
    - `002-promo-codes/`: Story 2, promotional codes.
        - `spec.md`: criteria R1 to R6.
        - `interpretation.md`: assumptions A1 to A7, the business risk in the rule, the dataset and how it is sampled.
        - `cases/`: TC-US2-01 to TC-US2-13.
    - `003-home-navigation/`: Story 3, link to the home page.
        - `spec.md`: criteria N1 to N3.
        - `interpretation.md`: assumptions C1 to C4 (what "prominent", "the site" and "top left" mean).
        - `cases/`: TC-US3-01 to TC-US3-04.
    - `004-return-dates/`: Story 4, invalid return dates.
        - `spec.md`: criterion RD1.
        - `interpretation.md`: the 36 departure and return pairs and how they are grouped.
        - `cases/`: TC-US4-01 to TC-US4-06.
    - `005-non-functional/`: requirements Q1 and Q2 from the backstory.
        - `spec.md`: how cross-browser similarity is covered and why the rest is deferred.
        - `cases/`: TC-NF-01 to TC-NF-04, all pending, each with its reason.
    - `101-toolchain/`: mise, profiles, the task catalogue, containers, CI and the agent harness. `spec.md`, `plan.md`, `tasks.md` (T101 to T131).
    - `102-e2e-wiring/`: exploring the live app and building the page layer, evidence, reporters and known defects. `spec.md`, `plan.md`, `tasks.md` (T201 to T214).
- `src/`: the suite's code, one folder per layer, each reachable through a path alias (`@domain/*`, `@data/*` and so on).
    - `domain/`: pure TypeScript, no Playwright. The oracles that decide what is expected.
        - `promo-code.ts`: the promotional-code oracle (`evaluatePromo`, `expectedPromoMessage`, `checkDigit`).
        - `schedule.ts`: the schedule oracle (labels to months, `classifyTrip`, `expectSearch`, `expectedOptions`).
        - `search-outcome.ts`: acceptance-criteria wording, `seatVerdictOf`, `promoMessageIn`.
        - `geometry.ts`: element boxes and the "visible", "top left" and "overlap" checks.
        - `trip.ts`: `TripSelection`, a search as the user makes it.
        - `text.ts`: `normalizeText`, whitespace collapsed the way browsers render it.
    - `data/`: what tests run with.
        - `promo-codes.dataset.json`: 103 generated codes. Generated, never edited by hand.
        - `promo-codes.ts`: loads and validates that dataset with Zod; `pickCodes` samples it.
        - `trips.ts`: the dropdown labels, all 36 pairs and their groups, `PROMO_TRIP`.
        - `site-pages.ts`: the pages that count as "the site" and the two viewports.
        - `random.ts`: seeded randomness (`mulberry32`, `seededStream`, `sample`, `pickFrom`).
        - `known-defects.ts`: the registry of failing tests and their logged MarsAir bug IDs (MARSAIR-1 to MARSAIR-8; 75 keys, 102 T213).
    - `core/`: `evidence.ts` (`EvidenceRecorder` port and `NullEvidenceRecorder`), `step.ts` (`@step` decorator) and `known-defect.ts` (the names a known defect travels under, shared by the fixture, the Allure adapter and `allure-known-issues.ts`).
    - `capabilities/`: role-based page/component objects and screenshot recorder (`ui/`, 102 T206); planned HTTP layer (`api/`, 102 T214).
    - `flows/`: `SearchFlow` and `NavigationFlow` (commands decorated with `@step`, never assert).
    - `queries/`: `SearchFormQuery`, `SearchOutcomeQuery`, `LayoutQuery`, `LocationQuery` (read-only views returning domain values).
    - `fixtures/`
        - `contracts.ts`: the only shapes a spec may use; the boundary between tests and the page layer.
        - `base.ts`: the engine's composition root: `runContext`, regular `evidence` fixture, `knownDefects` option and automatic defect-marking fixture. Imports nothing from MarsAir.
        - `e2e.ts`: MarsAir's composition root. Extends `base.ts`, wires concrete capabilities, flows, queries and `KNOWN_DEFECTS`, and exports `test`, `expect` and `runContext` to the specs.
    - `platform/`
        - `config.ts`: the only reader of environment variables in `src/` (`BASE_URL`, `TEST_SEED`, `TEST_TODAY`, `PICK_ALL`, `CI`, `PW_LANE`, `FARM_WS_URL`).
        - `reporters.ts`, `projects.ts`: reporter composer (list, HTML, JSON, blob, Allure 3) and lane composer (bundled, farm, BrowserStack Null Object).
        - `allure-known-defects.ts`: the Allure reporter, extended so a known defect is reported as failed with its bug ID, severity and issue link.
        - `allure-known-issues.ts`: reads the run's Allure results and builds the "Known defects" category and known-issue resolutions for `allurerc.mjs`.
- `tests/e2e/`: the four specs. They hold intent and data only, no locators.
    - `search-flow.spec.ts`: Story 1.
    - `promo-codes.spec.ts`: Story 2.
    - `home-navigation.spec.ts`: Story 3.
    - `return-dates.spec.ts`: Story 4.
- `tools/`: scripts that tasks run.
    - `generate-promo-codes.ts`: builds the promo dataset from the oracle and aborts if the two disagree.
    - `check-traceability.py`: the traceability gate.
    - `doctor.ts`: the version parity check.
    - `container.ts`: creates and checks `<CONTAINER_PREFIX>-net` and removes `<CONTAINER_PREFIX>-*` Docker resources.
    - `check-assertions.ts`: assertion-integrity gate (Constitution Principle I / D7).
    - `agent-sync.ts`: renders `.mcp.json`, `.vscode/mcp.json` and `.claude/settings.json` from `.agents/mcp.json` and verifies harness sync (`check:harness`).
    - `agent-context.ts`: prints session-start context (`mise run agent:context`) for incoming coding agents.
    - `publish-report.ts`: publishes the local Allure report to `gh-pages` (`mise run report:publish`; partial, 101 T126).
- `tasks/`: mise task files, one per concern: `test.toml`, `check.toml`, `ci.toml`, `report.toml`, `container.toml`, `agent.toml`, `data.toml`. A task not built yet stops with its plan ID.
- `mise.toml`: pinned tools, environment, settings, task includes, and the `deps` and `doctor` tasks.
- `mise.ci.toml`, `mise.container.toml`: profiles chosen with `MISE_ENV`.
- `mise.lock` and `.mise/locks/`: written by the first `mise install`. `mise.lock` pins every tool and points by digest to the npm-backed tools' own lockfiles under `.mise/locks/`. Commit both.
- `playwright.config.ts`, `allurerc.mjs`: Playwright lane/reporter wiring and Allure 3 config (`reports/history.jsonl`, `reports/known-issues.json`, plus the "Known defects" category and known-issue resolutions built by `src/platform/allure-known-issues.ts`).
- `tsconfig.json`: strict mode and the path aliases.
- `eslint.config.mjs`, `.dependency-cruiser.mjs`, `knip.json`: static validation gates (`check:lint`, `check:arch`, `check:unused`).
- `.agents/`: `mcp.json` (canonical MCP server and protected-paths source) and `repo-map.md` (Tree-sitter signature map generated by `mise run agent:map`).
- `repomix.config.json`: the repo map's only settings (git-based file ordering off, so the map depends only on its sources), read by `agent:map` and `check:harness`.
- `.mcp.json`, `.vscode/mcp.json`, `.claude/settings.json`: rendered from `.agents/mcp.json` by `mise run agent:sync`; checked by `mise run check:harness`.
- `package.json`, `package-lock.json`: libraries pinned exactly. The lockfile is the source of the Playwright version.
- `.gitignore`: keeps `node_modules/`, `reports/`, `mise.local.toml`, `.env` and the local `MasterDocs/` folder out of Git.
- `Containerfile`, `.dockerignore`, `compose.yaml`: multi-stage Playwright images (`<CONTAINER_PREFIX>-runner`, `<CONTAINER_PREFIX>-farm`) and `quick`/`real` Compose profiles on `<CONTAINER_PREFIX>-net` with zero published ports.
- Planned at the root: `tools` stage in `Containerfile` (101 T127), `.github/workflows/` (101 T125).
- `reports/`: created by runs, never committed: evidence screenshots, Allure results and report (`history.jsonl`, `known-issues.json`), HTML, JSON and blob reports.

## How the moving parts connect

Parts are joined through a small number of seams. Each seam has one owner, so a change on one side reaches the other side only through that seam.

| Seam | Joins | How | If one side changes |
| --- | --- | --- | --- |
| Fixture contract | Specs and the page layer | `src/fixtures/contracts.ts`; only the composition roots in `src/fixtures/` create page objects, flows and queries | Locators, page objects and flows can change freely; a new contract shape is the only thing that edits a spec |
| Oracles | Specs and expected results | Pure functions in `src/domain`, imported by specs, data and tools | A rule change moves every expectation at once; UI and API tests share the same oracle |
| Generated dataset | The promo oracle and the promo spec | `tools/generate-promo-codes.ts` imports the oracle and writes the JSON; `src/data/promo-codes.ts` validates it with Zod | After an oracle change, run `mise run data:promo`; if the generator's intent and the oracle disagree, nothing is written |
| Case IDs | Baseline cases and tests | `TC-` and `@assumption-` tags, checked by `mise run check:trace` | Renaming or retiring a case fails the gate until tests and cases agree |
| Assumption IDs | Interpretation docs, oracles, tags | The same ID (A3, B2, C1) in the doc, the oracle comment and the test tag | Changing an assumption touches all three in one change set (constitution, principle I) |
| Run context | The main process and every worker | `TEST_SEED`, `TEST_TODAY`, `PICK_ALL`, fixed once by `src/platform/config.ts` | Workers always draw the same sample and judge dates against the same month; never set these in mise config |
| Base URL | mise and Playwright | `BASE_URL` in `mise.toml`, validated by `src/platform/config.ts`, used as Playwright's `baseURL` | Must end with `/` so relative paths stay under `/JahirMedina/`; a run outside mise stops with a clear error |
| Task catalogue | People, agents, git hooks, CI and the tools | `mise run <task>`; workflows and hooks call tasks only | Renaming a task touches every caller; what a task does can change without touching any caller |
| Playwright version | Lockfile, images, laptops | `package-lock.json`, read into `PW_VERSION` for the image tag and compared by `mise run doctor` | Bumping Playwright means rebuilding images; `doctor` reports any drift |
| Profiles | Laptops and images | `mise.toml` shared; `MISE_ENV=container` turns off mise's Node | Laptops and images keep one configuration; the image's Node is checked against `EXPECTED_NODE_MAJOR` |
| Runner and farm | Tests and real browsers | `connectOptions` to `ws://farm:3000` on the suite's private network; same base image on both sides; the real-browser lane is planned (101 T118) | Playwright requires the same major and minor version on both sides, which the shared base guarantees |
| Evidence | Flow steps and reports | `@step` calls an injected `EvidenceRecorder`; it registers each screenshot with Playwright and Allure | The API suite gets a recorder that does nothing; the report job fails if Allure is missing a screenshot |
| Known defects | Failing tests and logged bugs | `src/data/known-defects.ts`, applied by an automatic fixture in `src/fixtures/base.ts` through its `knownDefects` option; shown in Allure as failed, with severity and issue link | Specs never change to mark a bug; fixing the bug turns the test red so the entry gets removed |
| Engine and target app | The reusable engine and MarsAir | `e2e.ts` extends the `test` from `base.ts`; the `knownDefects` option is the only MarsAir data the engine receives | MarsAir files change without touching the engine; an engine file importing a MarsAir file fails `check:arch` |
| Agent harness | Coding agents and the repository | `AGENTS.md`, the constitution, mise tasks; `agent:context` at session start; hooks will call tasks (planned 101 T123, T124) | Any agent gets the same rules and gates; switching agents changes no project file except rendered configs |
| Plan IDs | Specs, planned tasks, documents | Task IDs such as T114 in `specs/1xx/tasks.md`, printed by planned mise tasks | A planned task always names where its work is described |

Layers depend one way, enforced by dependency-cruiser (`check:arch`): tests depend on fixtures, data and domain; fixtures on everything below them; flows and queries on capability interfaces, domain and core; capabilities on domain and core; data on domain; platform on core; domain and core on nothing. Scripts in `tools/` import only `src/domain/*` and `src/data/random.ts`, and `allurerc.mjs` imports only `src/core/*` and `src/platform/allure-known-issues.ts`, because plain Node does not resolve the path aliases. `docs/architecture.md` draws the layers.

## Engine and target app

Besides its layer, every file belongs to one side. D21 in `docs/decisions.md` lists both sides file by file; this is the outline.

- **Engine**, reusable for any web application: the mise files, the task files except `tasks/data.toml`, `tools/doctor.ts`, `tools/container.ts`, `tools/check-traceability.py`, `playwright.config.ts`, `tsconfig.json`, `src/platform/`, `src/core/`, `src/fixtures/base.ts`, `src/domain/geometry.ts`, `src/domain/text.ts`, `src/data/random.ts`, the screenshot recorder (`src/capabilities/ui/screenshot-evidence.ts`), and `specs/101-toolchain/`.
- **Target app**, MarsAir: `BASE_URL`, `CONTAINER_PREFIX`, `specs/001-*` to `specs/005-*`, the promo generator and `tasks/data.toml`, the other domain and data files, page objects, flows, queries, `contracts.ts`, `e2e.ts` and `tests/`.

Engine files never import target-app files. The known-defects registry is the one piece of MarsAir data the engine uses, and it arrives as the `knownDefects` option that `e2e.ts` sets. Nothing is extracted into a separate boilerplate until a second application needs it.

## Where to change what

| I want to | Change | Then run |
| --- | --- | --- |
| Change how promo codes are judged | `src/domain/promo-code.ts` and `specs/002-promo-codes/interpretation.md`; case files if an assumption tag changes | `mise run data:promo`, `mise run check:trace` |
| Add promo codes for a new sub-scenario | `tools/generate-promo-codes.ts` and a case file in `specs/002-promo-codes/cases/` | `mise run data:promo`, `mise run check:trace` |
| Change how dates and labels are read | `src/domain/schedule.ts` and `specs/001-search-flow/interpretation.md` | `mise run test:list`, `mise run check:trace` |
| Change which pages count as "the site" | `src/data/site-pages.ts` and assumption C2 in `specs/003-home-navigation/interpretation.md` | `mise run test:list` |
| Add a test case | A case file in `specs/<feature>/cases/` and a test carrying its `TC-` tag | `mise run check:trace` |
| Mark a failing test as a known defect | Log the bug in the app's tracker, then add it to `src/data/known-defects.ts` with its tracker severity (`bug(<n>, '<Critical|High|Low>', '<title>')`), keyed by `<case ID>` when every test of the case fails, or by `<case ID> › <test title>` for one row (a bare title is not a key) | The suite |
| Change a locator | `src/capabilities/ui/`; specs stay untouched | The suite |
| Run more or fewer samples | `pick` in the generator or the sample size in a spec; `PICK_ALL=1` runs everything | `mise run test:list` |
| Pin a tool or a library | Tools: `mise.toml`. Libraries: `npm install --save-exact` | `mise install` or `mise run deps`, then `mise run doctor` |
| Add a mise task | A top-level table in the right `tasks/*.toml`; if not built yet, make it stop with its plan ID | `mise tasks ls` |
| Reuse the suite for another application | Replace the target-app files listed in D21 and set `BASE_URL` and `CONTAINER_PREFIX`; the engine files stay as they are | `mise run check:types`, `mise run check:trace` |
| Record a decision | A row in `docs/decisions.md` | Nothing |
| Build the next piece | Start at `specs/102-e2e-wiring/tasks.md`, task T201 | The task's own check |

## Rules worth knowing before the first change

The constitution holds the full set; these are the ones people trip over:

- Changing what a test expects needs a change to its baseline case in the same change set.
- Generated files (`src/data/promo-codes.dataset.json`, `mise.lock`, `.mise/locks/`, `.agents/repo-map.md`, `.mcp.json`, `.vscode/mcp.json`, `.claude/settings.json`, `reports/`) are rebuilt by their task, never edited by hand.
- The application's "Report an issue" form is never submitted by automation; logging bugs stays with a person.
