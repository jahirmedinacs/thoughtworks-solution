# Decision record

Every architectural decision for the suite, in the order taken. This file is the single source; `docs/architecture.md` describes the design these decisions produce. An amendment to the constitution, or any new decision, adds a row here in the same change set.

| ID | Date | Area | Decision | Why |
| --- | --- | --- | --- | --- |
| D1 | 2026-12-20 | Toolchain | mise only, for tools, environment profiles and tasks; no go-task, no npm scripts as orchestration | One tool, identical on laptops, in containers and in CI |
| D2 | 2026-12-20 | Reporting | Allure 3 (history in one `history.jsonl`) plus Playwright HTML and JSON, published to GitHub Pages | Trends for stakeholders, per-run detail for engineers, machine input for traceability |
| D3 | 2026-12-20 | Browsers | No stealth path. Bundled Playwright builds for quick end-to-end and API runs; a farm of real browsers for cross-browser comparison; WebKit optional; real iPhone Safari as a BrowserStack placeholder | Real-browser fidelity where it matters, speed elsewhere |
| D4 | 2026-12-20 | Containers | One Containerfile: `base`, `runner`, `farm` (real Chrome, real Edge, Playwright Firefox behind `playwright run-server`); all containers on one internal network with no published ports; Compose profiles `quick` and `real` | Same Playwright version on both sides; nothing exposed |
| D5 | 2026-12-20 | Agent context | Four layers plus a router: Spec Kit (intent), committed Tree-sitter map (where), Serena over language servers (what exists), checks (verify); `AGENTS.md` routes; code RAG deferred to a placeholder | No re-indexing, no invented paths or methods |
| D6 | 2026-12-20 | Agent harness | One source in `.agents/` rendered per agent by `agent:sync`; hooks call mise tasks; Playwright test agents treated as generated, healer limited to locators; agents work in a `tools` container without secrets; the repository is the only memory | Agent-agnostic, deterministic guardrails |
| D7 | 2026-12-20 | Assertion integrity | Constitution rule: changing or removing an existing `expect` requires changing its baseline case in the same change set | Keeps Spec Kit, agents and suite coherent |
| D8 | 2026-12-20 | Baseline cases | One file per case under `specs/<feature>/cases/`, outside `spec.md`; IDs never reused | `spec.md` must not grow into a god file |
| D9 | 2026-12-20 | Suite self-testing | No Vitest and no unit-test layer for suite code | KISS; types, Zod, linters and gates cover it |
| D10 | 2026-12-20 | Code layers | Layered architecture with one-way dependencies enforced by dependency-cruiser; Screenplay-ready (capabilities, flows, queries) | SOLID, readability, change isolation |
| D11 | 2026-12-20 | CI triggers | CI runs after a merge to main, nightly and on demand; pull requests trigger nothing; a red main stops the line | A pull request is its developer's responsibility |
| D12 | 2026-12-20 | Base image | Official `mcr.microsoft.com/playwright` image, tag derived from the lockfile; the image owns Node in containers, mise pins the same major on laptops, `doctor` compares | It is already Ubuntu plus Node plus browsers |
| D13 | 2026-12-20 | Known defects | A test exposing a logged bug is marked as an expected failure with a required bug ID | Green on known bugs, red on regressions and on fixes |
| D14 | 2026-12-20 | Evidence | Screenshots only, at every step, under `reports/evidence/`, registered with Playwright and Allure at step level; linkage checked in CI | Readable evidence; Allure shows nothing it is not told about |
| D15 | 2026-12-20 | Non-functional tests | Placeholders: pending cases plus planned projects or Compose profiles | The product's state makes results noise; time is limited |
| D16 | 2026-12-20 | Flaky tests | CI retries once, local never; pass-on-retry flagged flaky; no quarantine | Failures here are real defects, not flakiness |
| D17 | 2026-12-21 | Security scope, promo codes | Promo-code security and robustness run inside UI automation as pre-generated codes against an explicit interpretation (R1-R6, A1-A7): 101 codes, 13 cases, seeded sampling per run. Output-encoding, HTTP-robustness and passive header checks deferred to the security placeholder; active scanning a placeholder; rate limits and load out of scope | The rule itself is the main risk; the host is a shared recruiting instance |
| D18 | 2026-12-21 | Stories 1, 3, 4 | Exploratory readings become baseline cases: schedule oracle (B1-B7), navigation definitions (C1-C4), 17 cases; text-based result reading with the acceptance-criteria wording | Covers the exploratory testing as executable, traceable cases |
| D19 | 2026-12-21 | Toolchain specification | The suite's own engineering is specified as Spec Kit features numbered 101 and up; planned mise tasks and unwired fixtures exist and fail loudly with their plan ID | The catalogue is complete and honest from day one |
| D20 | 2026-12-21 | Coherence rules | Features 001-005 describe MarsAir, 101+ the suite; one case-header schema; a test's primary case is its first `TC-` tag, other `TC-` tags are cross-traces; known defects live in one registry applied by an automatic fixture; the repository decision record is this file | One shape for every artifact an agent reads |
| D21 | 2026-12-21 | Engine and target app | Every file belongs either to the engine (reusable for any web application) or to the target app (MarsAir), decided per file, not per folder; engine files never import target-app files; nothing is extracted or moved now. The fixture composition root is split accordingly: `src/fixtures/base.ts` (engine) and `src/fixtures/e2e.ts` (MarsAir, extends it) | The suite stays ready to become a boilerplate without being built as one (principle VIII); the boundary costs one file today |
| D22 | 2026-12-21 | Container prefix and network | `CONTAINER_PREFIX` in `mise.toml` prefixes every suite image, container and the virtual bridge network (`<prefix>-net`, outbound HTTPS enabled, zero published host ports); `net:up`, `net:check` and `container:nuke` create, verify and tear down only `<prefix>-*` resources | Explicit lifecycle, health check and safe reset without touching unrelated Docker networks or containers on the host; engine code stays generic (D21) |
| D23 | 2026-12-21 | TypeScript 6.0 bridge | Pin `typescript` to `6.0.3` until `typescript-eslint` supports TypeScript 7 natively | TypeScript 7 (`tsgo`) omits the JavaScript compiler API required by `typescript-eslint` (`T109`) and `dependency-cruiser` (`T110`); `6.0.3` is the official bridge release with full JS API and zero `npm ci` workarounds |
| D24 | 2026-12-21 | Git commit authorship | No coding agent may author or sign a commit as itself, nor add itself as a co-author (`Co-authored-by` or similar trailer); constitution amended to 1.1.0 | Git history records the human owner only |
| D25 | 2026-12-21 | Customer-facing text | Every customer-facing message (seat availability, promotions, prices or discounts, dates and date ranges) is legally binding text: it must match its acceptance criterion word for word and in one piece. Any deviation (other words, different case, a split sentence or another message inserted inside it) is a defect, never a question of style. Applied first to the seats message: assumption B8 and case TC-US1-08 (Story 1) | In a sale, the words shown to the customer can bind the seller: an availability, promotion or date text that is wrong or ambiguous in any way is a commitment the business did not mean to make. Existing verdicts read exact wording, so a reworded message read as no message and could hide other defects (TC-US1-06 passed on a past departure only because its seats text was reworded); the wording now has a case of its own |

## D21: engine and target app, file by file

Side and layer are separate axes: the layer says what a file does (domain, data, fixtures and so on), the side says whose it is. A layer can hold files from both sides.

Engine:

- Root: `mise.toml` except the `BASE_URL` and `CONTAINER_PREFIX` values, `mise.ci.toml`, `mise.container.toml`, `mise.lock`, `.mise/locks/`, `tsconfig.json`, `playwright.config.ts`, `allurerc.mjs`, `eslint.config.mjs`, `.dependency-cruiser.mjs`, `knip.json`, `Containerfile`, `.dockerignore`, `compose.yaml`, `package.json` except `name`, `package-lock.json`, `.gitignore`, `.agents/mcp.json`, `.agents/repo-map.md`, `repomix.config.json`, `.mcp.json`, `.vscode/mcp.json`, `.claude/settings.json`; planned `.github/workflows/`.
- Governance: constitution principles I to IX and its engineering rules; `AGENTS.md` except where it names MarsAir and features 001-005; `specs/101-toolchain/`.
- `tasks/*.toml` except `tasks/data.toml`; `tools/doctor.ts`, `tools/container.ts`, `tools/check-assertions.ts`, `tools/agent-sync.ts`, `tools/agent-context.ts`, `tools/check-traceability.py`.
- Code: `src/core/`, `src/platform/`, `src/domain/geometry.ts`, `src/domain/text.ts`, `src/data/random.ts`, `src/fixtures/base.ts`, `src/capabilities/ui/screenshot-evidence.ts`; planned `HttpPort` with its `APIRequestContext` adapter in `src/capabilities/api/`.
- Plan 102: T203, T204, T205, T210, T211, and the engine parts of T206 (screenshot recorder), T209 (`base.ts`), T212 (the applier and the `knownDefects` option) and T214 (`HttpPort` and adapter).

Target app (MarsAir):

- `BASE_URL`, `CONTAINER_PREFIX`, `package.json` `name`, constitution principle X, the MarsAir lines of `AGENTS.md`.
- `specs/001-*` to `specs/005-*`; `tasks/data.toml`; `tools/generate-promo-codes.ts`.
- Code: `src/domain/promo-code.ts`, `schedule.ts`, `search-outcome.ts`, `trip.ts`; `src/data/promo-codes.ts` and its dataset, `trips.ts`, `site-pages.ts`, planned `known-defects.ts`; planned page and component objects, gateways, `src/flows/`, `src/queries/`; `src/fixtures/contracts.ts`, `src/fixtures/e2e.ts`, planned `src/fixtures/api.ts`; `tests/`.
- `docs/architecture.md` and `README.md` describe both sides.

The one place where data crosses from the target app into the engine is the known-defects registry: `base.ts` declares a `knownDefects` option with an empty default, and `e2e.ts` sets it from `src/data/known-defects.ts`. `check:arch` (101 T110) enforces the import rule with the engine paths listed here.

## Refinements to earlier decisions

- **D5:** `agent:check` runs the fast subset (types, lint, layer rules); unused-code detection (knip) runs in the static gate.
- **D5, repo map (2026-12-21):** the map must be a function of its sources only. Repomix ordered files by git change frequency, so the map drifted with history while mise, which tracks only the sources, kept skipping `agent:map`. Every repomix setting now lives in `repomix.config.json` with `output.git.sortByChanges: false`, and both `agent:map` and `check:harness` read it, so the settings are written once (principle II).
- **D8:** the case header is `id`, `story`, `rules`, `assumptions`, `priority`, `status`, `traced_by`, `tags`, plus `reason` when pending and `dataset` when data-driven.
- **D11:** the pull-request farm smoke test was dropped with pull-request triggers; the farm is rebuilt on any merge that changes the lockfile, Containerfile or Compose file.
- **D13:** the mechanism is a known-defects registry (`src/data/known-defects.ts`, bug ID required by type) read by an automatic fixture that calls `testInfo.fail()`, so data-driven specs stay free of conditionals.
- **D14:** registration uses Playwright's step-level `step.attach` and Allure's attachment API inside the open step, not `testInfo.attach`.
- **D17:** the sampling switch is `PICK_ALL` for every dataset; results are read as normalised text (`SearchOutcome.text`) and the promo message is extracted from it.
- **D17, defect isolation (2026-12-21):** every invalid code's three digits add up to 9 or less, so its check digit never wraps. The live app rejects every code that needs a wraparound, so about two thirds of the invalid codes were rejected for that reason alone and their tests passed without testing their own rule. TC-US2-12 has one code per kind of non-ASCII letter (8 in all, so the dataset now holds 103 codes), so a run shows exactly which kinds the field accepts. The valid-code subsets are unchanged.
- **D13, after D21:** the registry entries are MarsAir data (`src/data/known-defects.ts`); the automatic fixture that applies them is engine code in `src/fixtures/base.ts`, which receives the registry through its `knownDefects` option.
- **D14, after D21:** `evidence` is a regular fixture in `src/fixtures/base.ts`, not an automatic one: flows ask for it, and the API fixture set (`src/fixtures/api.ts`) overrides it with `NullEvidenceRecorder`, so API tests never open a page.
- **D25, cases that forbid seats:** a case that forbids a seats message checks for any part of it in any wording, so a reworded message cannot make it pass.
- **D13, keys:** a registry key is a case ID, when every test of the case fails, or `<case ID> › <test title>` for one row. A bare title is not a key, because titles repeat across cases.
- **D4, runner image:** every run in the runner rebuilds its image first, so a run can never test older code than the working tree.
- **D4, network wording:** "internal" in D4 means private to the suite, not Docker's `--internal` flag. The network is a bridge with outbound access and no published ports (D22).
- **D14, evidence folders and missing screenshots:** `<variant>` ends with a short hash of the full title path (the first 8 hex characters of its SHA-1), so data-driven rows never share a folder; a screenshot that cannot be taken is recorded as an `evidence-missing` test annotation instead of being skipped silently.
