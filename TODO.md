# Post-submission TODO (scope-freeze backlog)

Last updated 2026-12-21 · Jahir Medina

The working tree is frozen for the 21 December 2026 submission on a verified baseline (448 tests: 168 passed, 280 known defects, 0 unexpected failures, 492/492 step screenshots, static gate green). Every architectural refinement surfaced during self-review is parked here rather than applied last-minute, preventing scope creep while keeping the next steps explicit for the pairing session.

---

## 1. Known-defect & Allure slice (SOLID / KISS)

- **Replace `AllureReporter` subclassing with public Allure JSON post-processing (OCP, LSP, KISS)**
  - *Where:* `src/platform/allure-known-defects.ts`, `src/platform/reporters.ts`, `tasks/report.toml`.
  - *Why:* `KnownDefectAllureReporter` subclasses `AllureReporter`, passes prototype-shadowed `TestCase` and `TestResult` views via `Object.create(...)` (changing object reference identity across `onTestBegin` → `onTestEnd`), and attaches undocumented `application/vnd.allure.message+json` buffers (`allure-playwright` 3.16.0 internals).
  - *Change:* Let stock `allure-playwright` write results unmodified, and run a small pure post-processor over `reports/allure-results/*-result.json` (Allure's public schema: `status`, `statusDetails.message`, `labels`, `links`), driven by `reports/results.json`.

- **Keep Allure's severity vocabulary out of `src/core` and `src/data` (SRP, DIP)**
  - *Where:* `src/core/known-defect.ts`, `src/data/known-defects.ts`, `src/platform/allure-*`.
  - *Why:* `DefectSeverity` in `src/core/known-defect.ts` uses Allure's five-level scale (`blocker | critical | normal | minor | trivial`), forcing `src/data/known-defects.ts` to map MarsAir's `'High'` to `'normal'` and `'Low'` to `'minor'`. Non-Allure consumers (such as the planned Overview report) lose the distinction between High and Medium/Normal.
  - *Change:* Use a vendor-neutral domain severity scale (`critical | high | medium | low`) in `src/core` and `src/data`, and map `high → normal`, `low → minor` solely inside `src/platform/allure-*`.

- **Stop concatenating and re-slicing defect strings across layers (KISS, SRP)**
  - *Where:* `src/fixtures/base.ts`, `src/core/known-defect.ts`, `src/platform/allure-known-defects.ts`.
  - *Why:* `base.ts` formats `${entry.bugId}: ${entry.summary}` into a single `issue` annotation, and `allure-known-defects.ts` strips the `${bugId}: ` prefix back off by index arithmetic.
  - *Change:* Emit `summary` in its own `DEFECT_ANNOTATION.summary` annotation so neither producer nor consumer parses formatted strings.

- **Single source of truth for `primaryCaseId` (DRY, Constitution Principle II)**
  - *Where:* `src/fixtures/base.ts`, `src/capabilities/ui/screenshot-evidence.ts` → `src/core/`.
  - *Why:* Both files define identical `^@?TC-` tag-extraction helpers.
  - *Change:* Export `primaryCaseId(tags)` once from `src/core/`.

---

## 2. POM, capabilities, flows, queries & fixtures (SOLID / POM / CQS)

- **Split `SearchPageCapability` into role interfaces (ISP, Law of Demeter)**
  - *Where:* `src/capabilities/ui/search-page.ts`, `src/flows/navigation-flow.ts`, `src/queries/location-query.ts`, `src/queries/search-form-query.ts`.
  - *Why:* `docs/architecture.md` specifies small role interfaces (`SearchForm`, `ResultView`, `Navigation`), but `SearchPageCapability` exposes 10 methods mixing form commands, form reads, location checks and `readonly header: SiteHeaderCapability`. Read-only queries receive mutating methods, and `NavigationFlow` reaches through `this.searchPage.header.clickLogo()` even when on `ResultsPage` or `ReportIssuePage`.
  - *Change:* Segregate into narrow role interfaces (`SearchFormCommands`, `SearchFormReader`, `HomeLocationReader`), and inject `SiteHeaderCapability` directly into `NavigationFlow`.

- **Remove `ResultsPage`'s locator from `SearchPage.submit()` (POM boundary, SRP)**
  - *Where:* `src/capabilities/ui/search-page.ts`, `src/capabilities/ui/results-page.ts`.
  - *Why:* `SearchPage.submit()` waits for `getByRole('heading', { name: 'Search Results', level: 2 })`, duplicating `ResultsPage.readOutcome()`. A page object should not know the next page's DOM structure, and client-side validation cases that stay on the search page would time out inside `submit()`.
  - *Change:* Keep `SearchPage.submit()` responsible only for submitting the form; let `ResultsPage` own synchronization on the results heading.

- **Deduplicate search execution between `SearchFlow` and `NavigationFlow` (DRY, SRP)**
  - *Where:* `src/flows/search-flow.ts`, `src/flows/navigation-flow.ts`.
  - *Why:* `NavigationFlow.open` (`case 'search'`) repeats the six form-interaction lines of `SearchFlow.forTrip`.
  - *Change:* Share one form-submission collaborator or compose `SearchFlow` so search mechanics live in one place.

- **Remove viewport mutation from `LayoutQuery` / `SiteHeader.readLayout()` (CQS)**
  - *Where:* `src/capabilities/ui/site-header.ts`, `src/queries/layout-query.ts`, `eslint.config.mjs`.
  - *Why:* `SiteHeader.readLayout()` executes `page.evaluate(() => window.scrollTo(0, 0))` inside a read query (`LayoutQuery.read()`), mutating browser state while reading and slipping past `playwright/no-eval` (which only flags `$eval` / `$$eval`).
  - *Change:* Move scroll positioning to an explicit command or navigation precondition, and evaluate adding `CallExpression[callee.property.name="evaluate"]` to ESLint's restricted syntax in `src/queries/` and `src/capabilities/`.

- **Give `src/queries/` real domain translation or drop pass-through wrappers (KISS)**
  - *Where:* `src/queries/*.ts`, `src/capabilities/ui/*.ts`.
  - *Why:* `LayoutQuery`, `LocationQuery`, `SearchFormQuery` and `SearchOutcomeQuery` are one-line pass-throughs because `src/capabilities/ui/*` already normalizes text and constructs domain types (`SearchOutcome`, `Box`).
  - *Change:* When implementing the HTTP seam (`T214`), keep raw extraction in `src/capabilities/` (`ui/` and `api/`) and move normalization / domain mapping into `src/queries/`, or collapse redundant pass-through wrappers where no translation exists.

- **Share capability instances per test lifecycle in the composition root (SRP / lifecycle hygiene)**
  - *Where:* `src/fixtures/e2e.ts`.
  - *Why:* Each flow and query fixture currently calls `new SiteHeader(page)` and `new SearchPage(...)` independently, creating up to three `SiteHeader` and two `SearchPage` instances in one test.
  - *Change:* Declare private capability fixtures (`siteHeader`, `searchPage`, `resultsPage`, `reportIssuePage`) in `e2e.ts` so every flow and query in a test shares one instance per `page`.

---

## 3. Static gates & harness polish

- **Finish `report:publish`: reconcile Allure history before publishing instead of replacing it (`T126` is partial; D26 workaround)**
  - *Where:* `tools/publish-report.ts`, `tasks/report.toml` (`report:merge`, `report:publish`).
  - *Why:* `report:publish` is a quick export: it replaces `gh-pages` with the local `reports/allure-report` and `reports/history.jsonl`, so runs published from another machine (or before a local history reset) disappear from the published trends; it only warns about them.
  - *Change:* With `report:merge` (`T119`), restore `history.jsonl` from `gh-pages` before `allure generate`, so every run appends to the published history, and turn the warning into a failure.

- **Lint and map `allurerc.mjs` directly:** Remove `allurerc.mjs` from `ignores` in `eslint.config.mjs` (configuring Node globals or migrating to `allurerc.ts` if Allure 3 CLI supports `.ts` configs across environments) and add `allurerc.mjs` to `repomix.config.json` alongside `playwright.config.ts`.

---

## 4. Planned Spec Kit tasks (already tracked by ID)

- **HTTP / API seam (`specs/102-e2e-wiring/tasks.md` T214):** `HttpPort`, `APIRequestContext` adapter, search-form gateway (`POST /JahirMedina` → HTML → `SearchOutcome`) and `src/fixtures/api.ts` overriding `evidence` with `NullEvidenceRecorder`.
- **Real-browser farm, reporting & CI (`specs/101-toolchain/tasks.md`):**
  - `T118` (real Chrome, real Edge, Playwright Firefox via `farm`), spikes `T129`–`T131`.
  - `T119` (shard merge, traceability overview report, history restore before publish); `T126` partially built as a quick export (D26), finished with `T119` and `T125` (see §3).
  - `T123`–`T124` (`agent:guard` and `agent:verify` hooks), `T125` (GitHub Actions workflows), `T127` (`tools` container), `T128` (git `pre-commit` hook installation).
- **Deferred non-functional cases (`specs/005-non-functional/cases/`):** `TC-NF-01` (axe accessibility), `TC-NF-02` (visual regression), `TC-NF-03` (search performance), `TC-NF-04` (output-encoding assertion covering Issue 9, passive HTTP headers and OWASP ZAP baseline once authorised).
