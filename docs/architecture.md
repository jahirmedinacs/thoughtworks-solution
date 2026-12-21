# MarsAir test automation suite: architecture

Last updated 2026-12-21 · Jahir Medina

## Context and principles

The suite tests MarsAir, the Thoughtworks QA exercise app, at lead-consultant scope: dockerized from day one, ready for coding agents, and traceable from user story to screenshot evidence.

- **Assessment:** MarsAir pairing interview on Dec 22, 2026, 15:00–16:00 Lima, with Thais Siqueira playing the client stakeholder. Submission due Dec 21, 2026, 15:00 Lima.
- **System under test:** [marsair.recruiting.thoughtworks.net/JahirMedina](https://marsair.recruiting.thoughtworks.net/JahirMedina), four user stories: basic search, promotional codes, link to the home page, invalid return dates.
- **Deliverables requested:** automated test scripts, a short testing approach, issues logged in the app’s embedded tracker, test cases, notes and questions.
- **Where things stand:** this document describes the target design. Build progress lives in `specs/101-toolchain/tasks.md` (toolchain, containers, CI, agent harness) and `specs/102-e2e-wiring/tasks.md` (page layer, evidence, reporters, known defects); decisions and their rationale in `docs/decisions.md`.

Principles that every later section follows:

1. **SOLID and design patterns throughout; KISS wherever it costs no coherence.**
2. **Dockerized from day one:** laptops and CI run the same images on the same private Docker network.
3. **One source of truth per concern:** the lockfile for the Playwright version, mise for tools and tasks, baseline cases for expectations, the repository for memory.
4. **Ready for, not built for:** future capabilities (BrowserStack, non-functional tests, code RAG) get a defined seam and a placeholder, not an implementation.
5. **Expectations belong to the spec:** no code, person or agent changes what a test expects without changing its baseline case.
6. **CI orchestrates, mise executes:** every pipeline step is a task anyone can run locally.

## Architecture at a glance

Three containers on one private Docker bridge network carry the whole suite: the runner, the real-browser farm and the coding agents’ tools.

```mermaid
flowchart LR
  entry["Laptop or CI<br/>mise run test:quick<br/>mise run test:real"]
  subgraph net["Private Docker bridge network<br/>no published ports, outbound access only"]
    runner["runner<br/>tests, fixtures, flows, queries<br/>bundled Chromium + Firefox, API tests"]
    farm["farm<br/>real Chrome, real Edge, Playwright Firefox<br/>playwright run-server, port 3000"]
    tools["tools (coding agents)<br/>Serena, Spec Kit, Playwright MCP<br/>no secrets mounted"]
  end
  site["MarsAir site<br/>system under test, public HTTPS"]
  bs["BrowserStack<br/>placeholder (TODO)<br/>real iPhone Safari"]
  pages["GitHub Pages<br/>Allure 3, overview, Playwright HTML"]
  entry --> runner
  runner -- "connects over WebSocket" --> farm
  tools -- "Playwright MCP" --> farm
  runner -- "browsers and API calls" --> site
  farm --> site
  entry -- "CI publishes" --> pages
  bs -.-> net
  classDef placeholder stroke-dasharray: 5 5
  class bs placeholder
```

The runner drives bundled browsers and API calls directly and reaches the farm for real browsers; CI publishes every main and nightly run to GitHub Pages.

## Toolchain and tasks

mise is the only toolchain manager and task runner: it pins every tool, loads the environment profile and runs every task, on laptops, in containers and in CI.

- **Pinned tools (`mise.toml`):** Node (laptops only), Python, uv, and Allure 3 and Repomix through mise’s npm backend; exact versions in the committed `mise.lock`. The Spec Kit CLI runs through `uvx`, pinned by `SPEC_KIT_REF`. Project libraries (Playwright, Zod, TypeScript, linters) are pinned exactly in `package.json` and `package-lock.json`.
- **Environment profiles:** `MISE_ENV` layers `mise.<env>.toml` over the shared config: no profile on laptops, `ci` in CI runners, `container` inside the images.
- **Node ownership:** inside containers the Playwright image owns Node, and the `container` profile sets `disable_tools = ["node"]`. Laptops pin the same Node major; `mise run doctor` flags any drift.
- **Task files:** `[task_config] includes = ["tasks/*.toml"]` splits tasks by concern: `test`, `check`, `ci`, `report`, `container`, `agent`, `data`. Included files declare each task as a top-level table (`["check:types"]`), not under `[tasks]`.
- **Specification:** the toolchain has its own Spec Kit feature, `specs/101-toolchain/` (spec, plan, tasks). Tasks not built yet exist and fail with their plan ID.
- **Two levels:** host tasks start and stop containers through Compose; inner tasks run Playwright inside the runner.
- **No other orchestrators:** no go-task, no npm scripts as orchestration, no logic in workflow YAML.

| Task | What it runs | Used by |
| --- | --- | --- |
| `deps`, `doctor` | Install libraries exactly as the lockfile pins them; check Node and Playwright parity | Everyone |
| `test:list` | Collect tests without browsers (honours `TEST_SEED`, `TEST_TODAY`, `PICK_ALL`) | Local, agents |
| `test:quick` | API tests plus bundled Chromium and Firefox in the runner | Local, `ci.yml` |
| `test:real` | Real Chrome, real Edge and Playwright Firefox through the farm, which it starts and stops | Local, `nightly.yml` |
| `test:nightly` | `test:real` with `PICK_ALL=1`, so every dataset row runs | `nightly.yml` |
| `demo`, `demo:clean` | Blank-state run in the runner (clears `reports/` but keeps the Allure history), then the Allure report; `demo:clean` first removes the suite's Docker resources and rebuilds the runner | Local |
| `check:types`, `check:trace`, `check:lint`, `check:arch`, `check:unused`, `check:harness`, `check:assertions` | The static checks | Static gate, agents, git hook |
| `ci:static`, `ci:merge` | Every check; then static gate, images, quick lane and report in order | `ci.yml` |
| `pre-commit` | `agent:check`, `check:trace`, `check:assertions` | Git hook from `mise generate git-pre-commit` |
| `report:merge` | Merge shards, traceability, overview, Allure 3 | CI report job |
| `report:publish` | Partially built (T126, D26): publish the local Allure 3 report and `history.jsonl` to `gh-pages` as one fresh commit; `-- --dry-run` pushes nothing. History restore, Playwright HTML and overview come with T119 | Local on demand; CI publish job |
| `report:allure`, `report:open` | Build and open the Allure 3 report from local results | Local |
| `image:build`, `farm:up`, `farm:down`, `farm:versions` | Build the images with `PW_VERSION` from the lockfile; run and inspect the farm | Local, CI |
| `net:up`, `net:check`, `container:nuke` | Create and verify the suite network; remove only `<CONTAINER_PREFIX>-*` resources | Local, CI |
| `data:promo` | Regenerate the promotional-code dataset | Local |
| `agent:specify`, `agent:check`, `agent:map`, `agent:sync`, `agent:mcp`, `agent:context`, `agent:guard`, `agent:verify` | The agent harness, including the local headed Playwright MCP (see Agent context and harness) | Agents, hooks |

`mise tasks ls` lists all 38; the inner task `pw:test` is hidden and runs inside the runner; a task not built yet exits 1 naming its ID in `specs/101-toolchain/tasks.md`.

## Containers, browsers and lanes

Three images built from one Containerfile share the official Playwright base, so the test runner and the browser farm always run the same Playwright version, and the agents’ tools see the same toolchain.

| Stage | Built from | Adds | Purpose |
| --- | --- | --- | --- |
| `base` | `mcr.microsoft.com/playwright:v${PW_VERSION}-noble`: Ubuntu 24.04, Node, bundled Chromium, Firefox and WebKit, OS dependencies | mise (`container` profile), `npm ci` from the lockfile | Shared by every image |
| `runner` | `base` | Test code | Quick lane and API tests |
| `farm` | `base` | Real Google Chrome and Microsoft Edge (`playwright install chrome msedge`), `playwright run-server` as entry point | Real-browser lane |
| `tools` | `base` | Serena, the Spec Kit CLI, Playwright MCP pointed at the farm; no secrets | Coding agents |

- **Version source:** `mise run image:build` reads the Playwright version from the lockfile and passes it as `PW_VERSION`, so the image tag never needs syncing by hand.
- **Run settings:** `init`, `ipc: host`, non-root `pwuser` plus the seccomp profile, which keeps Chromium’s sandbox on.
- **Network:** every container joins one private Docker bridge network and no port is published. The network is named `<CONTAINER_PREFIX>-net` and keeps outbound access, which the tests need to reach MarsAir; it must not be created with Docker's `--internal` flag, and `net:check` fails if it is (D22). `net:up` creates it as a labelled bridge, every run in the runner calls it first, and Compose joins it as an external network. Images and containers carry the same prefix (`<CONTAINER_PREFIX>-runner`, `<CONTAINER_PREFIX>-farm`), so `container:nuke` removes only the suite's own resources. The runner reaches the farm at `ws://farm:3000/<path>`.
- **Local app caveat:** in farm mode `localhost` means the farm container; a locally hosted app is reached through `host-gateway`.
- **Compose profiles:** `quick` starts the runner; `real` adds the farm. The runner’s dependency on the farm is optional (`required: false` plus a health check).
- **Farm freshness:** rebuilt nightly to pick up the latest stable Chrome and Edge, and on any merge that changes the lockfile, Containerfile or Compose file. Browser versions are recorded in every report.

| Lane | Browsers | Runs in | When |
| --- | --- | --- | --- |
| Quick | API, bundled Chromium, bundled Firefox | Runner | Every merge to main, locally on demand |
| Real | Real Chrome, real Edge, Playwright Firefox | Farm via `run-server` | Nightly, manual |
| Opt-in | Bundled WebKit | Runner | On demand |
| Placeholder | Real iPhone Safari | BrowserStack | TODO |

- **Engines, not brands:** Chrome and Edge both run Blink, so coverage comes from three engines: Blink, Gecko and WebKit. WebKit has low priority because real iPhone Safari needs real devices.
- **Firefox in the farm:** Playwright drives its own patched Gecko build, not Mozilla’s official Firefox, whose WebDriver BiDi support in Playwright is still experimental. It is labelled “Playwright Firefox”, and an official-Firefox slot stays disabled.
- **Browser selection:** each Playwright project sets `channel`; Playwright Test forwards its launch options to `run-server`, which opens that browser in the farm.
- **Providers are configuration only:** `bundled` launches locally, `farm` sets `connectOptions`, `browserstack` is a Null Object placeholder. Each provider declares capability flags (for example console capture), and a test that needs a missing capability is skipped with a note instead of passing falsely.

## Code architecture

The code is split into layers with one-way dependencies: tests state intent, a single composition root wires the concrete classes, and dependency-cruiser fails the build on any import that points the wrong way.

```mermaid
flowchart TD
  tests["tests<br/>api, e2e, placeholders"]
  data["data<br/>builders and generators"]
  fixtures["fixtures<br/>composition root"]
  platform["platform<br/>config, projects, reporters"]
  flows["flows<br/>commands, never assert"]
  queries["queries<br/>read side, domain values"]
  capabilities["capabilities<br/>ui: page and component objects, role interfaces<br/>api: HttpPort adapter, gateways, Zod contracts"]
  domain["domain<br/>value objects, oracles"]
  core["core<br/>@step, evidence port"]
  tests --> data
  tests --> fixtures
  fixtures --> platform
  fixtures --> flows
  fixtures --> queries
  flows --> capabilities
  queries --> capabilities
  capabilities --> domain
  capabilities --> core
  data --> domain
  platform --> core
```

Flows and queries also use domain values and core directly, and tests read domain oracles to compute expected results; no layer imports anything above it.

| Layer | Holds | Patterns | May depend on |
| --- | --- | --- | --- |
| `src/domain` | Value types (`TripSelection`, `FlightMonth`, `PromoVerdict`, `SearchOutcome`, `Box`), rules and test oracles (`evaluatePromo`, `classifyTrip`, `expectSearch`, `seatVerdictOf`) | Value Object, Specification, Test Oracle | Nothing |
| `src/data` | Datasets and their Zod-validated loaders, trip pairs and groups, the site page set, seeded samplers, the known-defects registry; builders when a test needs one. Generators live in `tools/` | Factory, Builder | `domain` |
| `src/core` | `@step` decorator, `EvidenceRecorder` port, typed errors, known-defect names shared by the fixture, the Allure adapter and `allure-known-issues.ts` | Decorator, Null Object | Nothing |
| `src/capabilities/ui` | Page objects and component objects (`SiteHeader` composed into every page), role interfaces (`SearchForm`, `ResultView`, `Navigation`) | Page Object, Component Object, composition over inheritance | `core`, `domain` |
| `src/capabilities/api` | `HttpPort` with an adapter on `APIRequestContext`, gateways, Zod contracts, response-to-domain mapping | Port and Adapter, Gateway, Anti-corruption layer | `core`, `domain` |
| `src/flows` | Business actions; never assert | Facade, Command | Capability interfaces, `domain`, `core` |
| `src/queries` | Read-only state returned as domain values | Query object, Command–Query Separation | Capability interfaces, `domain`, `core` |
| `src/fixtures` | Composition roots: `base.ts` (engine: run context, evidence, known defects), `e2e.ts` (MarsAir's e2e `test`, extends `base.ts`), `api.ts` for the API seam (extends `base.ts`); `contracts.ts` (the shapes specs may use) | Dependency Injection, Composition Root | Everything above, `platform` |
| `src/platform` | Config loader (the only reader of `process.env`), project composer, reporter composer, traceability reporter | Factory, Strategy, Observer, Null Object | `core` |
| `tests` | `e2e` (four specs); `api` and `nonfunctional` arrive with their tasks | Data-driven tables | `fixtures`, `data`, `domain` |

**Screenplay-ready by construction:** capabilities map to Abilities, flows to Tasks and queries to Questions, so moving to Screenplay is a refactor, not a rewrite.

**Engine and target app (D21):** besides its layer, every file belongs to one side: the engine, reusable for any web application, or the target app, MarsAir. A layer can hold both (`src/domain/geometry.ts` is engine, `src/domain/schedule.ts` is MarsAir). Engine files never import target-app files, which `check:arch` enforces. `docs/decisions.md` lists every file by side; nothing is extracted until a second application needs it.

SOLID at project level:

- **Single responsibility:** a UI change touches only `capabilities`, a rule change only `domain`, an environment change only `platform`.
- **Open/closed:** a new page, lane, provider or reporter is a new module plus one registration; existing modules stay untouched.
- **Liskov substitution:** providers, HTTP adapters and components honour their contracts; capability flags make any gap explicit.
- **Interface segregation:** flows depend on small role interfaces, and API tests receive a fixture set with no `page`.
- **Dependency inversion:** tests depend on flows and queries; concrete classes exist only in the composition root.

Conventions:

- TypeScript in strict mode; path aliases (`@domain/*`, `@flows/*` and so on) make layer boundaries explicit.
- Locators are role-based and private to capabilities; raw CSS or XPath and fixed waits are rejected by `eslint-plugin-playwright`.
- No `BasePage` class: shared behaviour comes from composed components.
- No separate unit-test layer for suite code (KISS): strict types, Zod, linters, dependency rules and the harness gates carry correctness.
- Path aliases are relative (`"@domain/*": ["./src/domain/*"]`) with no `baseUrl`, which TypeScript 7 rejects; the suite pins TypeScript 6.0.3 until its linters support 7 (D23).
- Relative imports inside a layer carry the `.ts` extension, as Node's type stripping requires; imports across layers use the aliases, which tsc and Playwright resolve from tsconfig `paths`. Plain Node does not read `paths`, so scripts in `tools/` import only `src/domain/*` and `src/data/random.ts`, and `allurerc.mjs` imports only `src/core/*` and `src/platform/allure-known-issues.ts`, whose imports are all relative (enforced by `check:arch`).
- JSON imports declare `with { type: 'json' }`, as ES modules require.
- Specs depend only on the shapes in `src/fixtures/contracts.ts`; until a fixture is wired, it fails loudly with its own name, so no spec can pass by accident.
- Per-run values (`TEST_SEED`, `TEST_TODAY`, `PICK_ALL`) are fixed once in the main process by `src/platform/config.ts`, which `playwright.config.ts` imports; every worker inherits them, so all workers draw the same samples and judge dates against the same month.

```ts
// src/fixtures/e2e.ts: MarsAir's composition root, extending the engine's test from base.ts
export const test = engineTest.extend<E2EFixtures>({ search: /* SearchFlow */, outcome: /* SearchOutcomeQuery */ });

// tests/e2e/return-dates.spec.ts: intent plus oracle, no locators
for (const trip of pickFrom(tripsIn('short', runContext.today), 2, rand, runContext.pickAll)) {
  test(`${trip.departing} → ${trip.returning}`, async ({ search, outcome }) => {
    await search.forTrip(trip);
    expect(seatVerdictOf((await outcome.read()).text)).toBe('impossible-schedule');
  });
}
```

## Test design

Every expected result comes from a baseline case or a domain oracle, never from the application’s current behaviour.

**Baseline cases**

- **Location:** `specs/<NNN-feature>/cases/<ID>.md`, one case per file. `spec.md` links to the folder instead of listing cases, so it stays small as scope grows.
- **Interpretation:** each feature folder has an `interpretation.md` with the rules taken from the story, our numbered assumptions, and the stakeholder question each assumption raises. Tests that rest on an assumption carry `@assumption-<ID>`.
- **Header fields:** `id`, `story`, `rules`, `assumptions`, `priority`, `status` (`active`, `pending` or `retired`), `traced_by`, `tags`; `reason` when pending, `dataset` when data-driven. One schema for every feature.
- **Feature numbering:** 001-005 describe MarsAir (each with `spec.md`, `interpretation.md` where needed, and `cases/`); 101 and up describe the suite itself (`spec.md`, `plan.md`, `tasks.md`).
- **Current catalogue:** 35 cases: 31 active across features 001-004 (TC-US1-01 to 08, TC-US2-01 to 13, TC-US3-01 to 04, TC-US4-01 to 06) and 4 pending in 005 (TC-NF-01 to 04); 82 tests per browser on a merge run, 224 on a nightly run.
- **IDs are permanent:** a retired case keeps its file and its ID is never reused.
- **Link to code:** each test carries its case ID and story as Playwright tags. Its primary case is its first `TC-` tag; further `TC-` tags are cross-traces (the valid-length Story 4 tests also trace TC-US1-04).

**Oracles and data**

- Domain oracles compute the expected outcome for any input; tests compare the application’s outcome with the oracle’s.
- Data-driven tables come from generators: every departure and return combination, valid promotional codes, wrong check digits, malformed codes. Each invalid code breaks one rule and needs no check-digit wraparound, so another defect cannot decide its result (D17).
- UI and API tests produce the same `SearchOutcome` domain value, so both levels share one oracle and differ only in how they reach the application.

**Known defects**

- A test that exposes a logged bug is registered in `src/data/known-defects.ts`, where the type requires a bug ID from the application’s own “Report an issue” tracker; an automatic fixture in `src/fixtures/base.ts`, which receives the registry through its `knownDefects` option, marks it as an expected failure with `testInfo.fail()` and an `issue` annotation, plus the bug’s severity and tracker address.
- The pipeline stays green on known bugs, turns red on new regressions, and turns red when a known bug is fixed, so the marker is removed instead of going stale.
- The Allure report shows a known defect as failed, never as passed: `src/platform/allure-known-defects.ts` extends the stock Allure reporter, which would record an expected failure as passed. Each such result carries its bug ID, severity (the registry maps the tracker's scale to Allure's: Critical shows as critical, High as normal and Low as minor) and issue link, falls under the category “Known defects” (grouped by severity and bug) and has a known-issue resolution; a failure with no logged bug falls under “Unexpected failures”. `src/platform/allure-known-issues.ts`, called by `allurerc.mjs`, derives these rules from the run’s own results.
- Lint rejects `test.fail()` in spec files: the registry is the only way to mark a known defect, so data-driven specs stay free of conditionals.

**Assertion integrity (constitution rule)**

- Changing or removing an existing `expect` requires a change to its baseline case in the same change set.
- Enforced by `agent:check`, the pre-commit hook and CI, which compares main before and after each push.

**Traceability gate**

- Every test tag points to an existing case; every active case has at least one test; every pending case states a reason; a retired case has no tests left (`tools/check-traceability.py`).
- The overview report shows each story and case as pass, known defect (with bug ID), regression, uncovered or pending.

**Flaky tests:** CI retries once and local runs never retry. A test that passes only on retry is flagged flaky in the run summary and in Allure; there is no quarantine mechanism.

## Evidence and reporting

The only evidence is a screenshot after every step of every test, stored in its own folder and registered with Allure at step level; a screenshot Allure does not know about fails the report job.

**Capture**

- Playwright’s own capture is off: `screenshot`, `video` and `trace` are all `off`. A trace toggle exists as a disabled placeholder.
- The `@step` decorator wraps each flow method in `test.step`. Inside that step’s callback, a `finally` block calls the injected `EvidenceRecorder`, so a failing step is captured too; that screenshot becomes the bug evidence.
- API tests receive a Null Object recorder, so no code checks whether a page exists.
- Format: JPEG, full page, to keep size reasonable when every step is captured.
- A screenshot that cannot be taken (closed page or any error) never throws, because capture runs in `finally` and must not replace the step's own error; it is recorded as an `evidence-missing` test annotation instead.

**Storage**

```
reports/evidence/<case-id>/<variant>/<project>/attempt-<n>/<NN>-<step>.jpg
```

- Grouped by the test’s primary case ID, so evidence lines up with traceability and bug IDs; `<variant>` separates data-driven rows and ends with a short hash of the full title path (the first 8 hex characters of its SHA-1), so rows with long, similar titles never share a folder; `attempt-<n>` keeps a retry from overwriting the first attempt.
- All generated output lives under `reports/`, which git ignores; Playwright’s `outputDir` points there too, so the repository root stays clean.
- The same case’s screenshots from Chrome, Edge and Firefox sit side by side, a lightweight check of the requirement that the site looks similar across browsers.

**Linkage to the reports**

- The recorder registers each file while the step is still open, so it belongs to that step: Playwright’s `step.attach` attributes it to the step in the HTML report ([TestStepInfo](https://playwright.dev/docs/api/class-teststepinfo)), and Allure’s attachment API registers it in `allure-results` ([Allure Playwright](https://allurereport.org/docs/playwright)).
- Allure copies each attachment into its own results, so the published report is self-contained.
- Contract check in the report job: the number of evidence JPEGs on disk must equal the number of image attachments in `allure-results`; otherwise the job fails.
- Spike: confirm that using both registration paths does not create duplicate attachments in Allure.

**Reports**

| Report | Built from | Audience | Published |
| --- | --- | --- | --- |
| Allure 3 | `allure-results` merged from all shards, `history.jsonl` for trends; known defects shown as failed, by severity and issue | Client, product owner, team | GitHub Pages, every main and nightly run |
| Overview | Baseline cases, merged JSON results, bug IDs | Client, product owner | GitHub Pages, with Allure |
| Playwright HTML | Merged blob reports | Engineers | GitHub Pages (after T119) and CI artifacts |
| Run summary | Merged JSON results | Whoever opens the CI run | CI job summary |

- Allure history lives in one `history.jsonl` on the `gh-pages` branch; publishing is serialized so two runs never write it at once: each publish replaces the branch with one commit pushed with a lease, so a concurrent publish fails instead of overwriting (D26).
- Until `report:merge` (T119) restores and reconciles the history, `report:publish` exports the local report as it is: the latest local run wins, and a warning names published runs the local `history.jsonl` lacks (D26).
- Pages carries only the latest run’s evidence; trends come from `history.jsonl`, not from old screenshots.

## CI/CD

CI runs only after a merge to main, on a nightly schedule or by hand; pull requests trigger nothing, because a pull request’s quality is its developer’s responsibility.

| Workflow | Trigger | Does |
| --- | --- | --- |
| `ci.yml` | Push to main, manual | Static gate, build images, quick lane, report, publish |
| `nightly.yml` | Schedule, manual | Rebuild farm with the latest Chrome and Edge, real lane, report, publish |
| `baselines.yml` | Manual (placeholder) | Regenerate visual baselines inside the farm and open a pull request |
| `browserstack.yml` | Disabled (placeholder) | Real iPhone Safari on BrowserStack |
| `_lane.yml` | Called by `ci.yml` and `nightly.yml` | Reusable lane: projects, shard count, report |

Stages of `ci.yml`, cheapest first:

1. **Static gate** (`mise run ci:static`, one job, no containers): lint, type check, dependency-cruiser, knip; repo map and rendered agent files in sync with their sources; every test tag points to an existing case; every active case has a test; assertion integrity between main before and after the push.
2. **Build images:** runner image built with layer caching and pushed to GitHub’s container registry, tagged by commit. The farm is rebuilt only when the lockfile, Containerfile or Compose file changed; otherwise the latest nightly farm is used.
3. **Test matrix:** projects × shards, shard count a variable starting at 1, `fail-fast` off. Each shard produces only raw output: blob report, `allure-results`, evidence.
4. **Report** (runs even when tests fail): merges blob reports into HTML and JSON, runs the traceability gate, builds the overview and the Allure 3 report with `history.jsonl` restored, checks evidence linkage, writes the job summary.
5. **Publish** (`mise run report:publish`): replaces the `gh-pages` branch with the Allure report and `history.jsonl` in one commit, in a serialized concurrency group (D26). Partially built: the quick export runs on demand; the restored history and the merged reports wait for T119, the concurrency group for T125.

Policies:

- **Local parity:** every stage is a mise task; Compose starts the farm in CI exactly as on a laptop, never GitHub Actions `services`, so there is one definition of the topology.
- **Red main means stop the line:** fix forward or revert promptly; the same gates run locally as one command.
- **Known defects and flaky tests:** as defined in Test design.
- **Permissions:** read-only by default; only the build job may push images and only the publish job may write to `gh-pages`.
- **Supply chain:** third-party actions pinned to exact commit hashes; secrets (BrowserStack later) exist only in CI.
- **Caching:** mise’s GitHub action caches the toolchain; image builds reuse cached layers; browsers live inside the images.
- **Concurrency:** a newer push cancels an older test run, never a publish.

## Agent context and harness

A coding agent gets four layers of context, one job each, plus a harness that decides when context loads and what the agent may do; nothing re-indexes the whole repository after a change.

| Layer | Answers | Tool | Stays current by |
| --- | --- | --- | --- |
| Intent | What to build, by which rules | Spec Kit: `constitution.md`, `spec.md`, `cases/`, `plan.md` (real directory structure), `tasks.md` (exact file paths); `/speckit.analyze` before implementation | Spec Kit workflow |
| Map | Where things are | Tree-sitter signature map of every path and exported symbol, committed to the repository | `mise run agent:map`: runs only when sources change; its settings live in `repomix.config.json` with git-based file ordering off, so the map is a function of the sources alone (D5); `check:harness` fails if stale |
| Query | What exactly exists | Serena MCP over language servers (`find_symbol`, `find_referencing_symbols`) | Language servers update incrementally |
| Verify | Whether the change holds | `mise run agent:check`: types, ESLint with the Playwright plugin, dependency-cruiser; knip runs in the static gate | Runs after every edit |

**Router: `AGENTS.md`**, read by most coding agents including Claude Code. Its routine: read the spec and plan, check the map, confirm a symbol with Serena before using it, never create a path the plan does not list without updating the plan, run `agent:check` before calling anything done.

**Harness**

- **One source, many agents:** `.agents/` holds MCP servers, hooks, protected paths and the map. `mise run agent:sync` renders each agent’s native files (`.mcp.json`, `.claude/settings.json`, `.vscode/mcp.json`); rendered files are committed and CI checks they match the source.
- **Tools:** Serena for code, Spec Kit commands, Playwright MCP pointed at the browser farm, so agents and tests share one browser setup.
- **Hooks call mise tasks:**
  - Session start and after context compaction: `agent:context` prints map freshness, the active feature, `tasks.md` progress and the last failing tests.
  - Before an edit or command: `agent:guard` blocks generated or protected paths and destructive commands.
  - After an edit: `agent:check`, scoped to the changed file, plus that file’s map entry.
  - When the agent says it is done: `agent:verify` runs the full checks and the affected tests, and keeps the agent working while anything fails.
  - Agents without hooks: the same tasks run in the git hook (`pre-commit` task, written by `mise generate git-pre-commit`) and in CI.
- **Sandbox:** the agent works in a `tools` container on the suite's private network, with no secrets mounted; deny rules for protected paths are backed by hooks and git gates.
- **Playwright test agents** (`init-agents`): treated as generated files and never hand-edited; project rules live in `AGENTS.md` and the constitution. The planner writes into the Spec Kit feature folder, the generator writes tests through the project fixtures via the seed test, and the healer may change locators only.
- **Assertion integrity:** enforced for agents exactly as for people (see Test design).
- **One memory:** the repository itself (`docs/decisions.md`, the constitution in `.specify/memory/`), never tool-private memories.

## Deferred work and placeholders

Non-functional testing is deferred on purpose: testing effort follows product risk and maturity, and on a site with broken styling that posts its search form back to itself, accessibility, visual-regression and performance results would be noise.

Each deferred item has a seam in the design and a visible marker, so it reads as a decision, not a gap: a disabled Playwright project or Compose profile, plus a baseline case with status `pending` and its reason.

| Item | Planned tool | Seam | Revisit when |
| --- | --- | --- | --- |
| Accessibility | axe in Playwright | TC-NF-01 (pending), planned project `nonfunctional/a11y` | The UI is stable |
| Visual regression | `toHaveScreenshot` in the farm, `baselines.yml` | TC-NF-02 (pending), after spike T131 | The styling is fixed |
| Performance | k6 or Lighthouse | TC-NF-03 (pending), planned Compose profile `perf` | Real API calls exist |
| Security beyond promotional codes | API-layer assertions, OWASP ZAP baseline | TC-NF-04 (pending), planned Compose profile `security` | The host owner allows active scans |
| Real iPhone Safari | BrowserStack Automate | `browserstack` provider (Null Object), `browserstack.yml` | Mobile coverage is required |
| Official Firefox | Playwright over WebDriver BiDi | Disabled channel slot in the farm | Playwright supports it |
| Code RAG for agents | Vector index as an MCP service | `rag` Compose profile | The codebase outgrows the map and language servers |
| Traces | Playwright trace on failure | Disabled config toggle | Screenshots stop being enough to debug |

Promotional-code abuse (forgeable codes, digit swaps, malformed input) is not deferred: it runs inside the UI suite as TC-US2-01 to 13 (D17). Rate limits and load stay out of scope on a shared recruiting host.

## Open items and spikes

No design question remains open; the security scope was settled by D17. Four spikes de-risk the build, each a task that gates the work depending on it:

- **T129** (101): one farm opens real Chrome or real Edge as each project’s `channel` asks, before the real lane (T118).
- **T130** (101): real Chrome and Edge exist for linux/arm64, before the image build (T114).
- **T131** (101): farm screenshots are stable across runs, before visual comparison (TC-NF-02).
- **T205** (102): one Allure attachment per step when both registration paths are used.

## Decisions

Twenty-six decisions (D1 to D26) shape this design. Each one, with its date, rationale and later refinements, is recorded once, in `docs/decisions.md`.
