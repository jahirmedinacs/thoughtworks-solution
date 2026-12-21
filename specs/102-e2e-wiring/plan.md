# Implementation Plan: Wiring the end-to-end suite to MarsAir

**Feature**: `102-e2e-wiring` · **Spec**: `spec.md` · **Tasks**: `tasks.md` · **Date**: 2026-12-21

## Summary

Explore the live app first and record what the contracts need, then implement one layer at a time from the bottom up (core, capabilities, flows and queries, fixtures), then reporters and lanes, then known defects. The specs and the domain oracles already exist and must not change.

## Exploration checklist (`exploration.md`)

1. Accessible names of the departure and return dropdowns, the promotional-code field and the submit control.
2. The search request: method and URL (decides the API seam in T214).
3. The results area: a landmark, heading or region that contains every message, and nothing else.
4. Where the promotional message renders relative to the seat message.
5. Whether "Book a ticket to the red planet now!" is a link on every page in `SITE_PAGES`.
6. The logo: element, accessible name, link target.
7. The "Report an issue" link: position and URL; the report page's structure, opened and never submitted.
8. Whether `PROMO_TRIP` ("July (next year)" to "July (two years from now)") shows seats. (T202: it did not; `PROMO_TRIP` is now "July" to "December (two years from now)".)
9. Bug candidates seen while exploring, for the human to log in the app's tracker.

## Files to create

| Layer | File | Implements |
| --- | --- | --- |
| core | `src/core/evidence.ts` | `EvidenceRecorder` port and `NullEvidenceRecorder` |
| core | `src/core/known-defect.ts` | Known-defect vocabulary: severity scale, annotation and Allure label names shared by the fixture, the Allure adapter and `src/platform/allure-known-issues.ts` |
| core | `src/core/step.ts` | `@step` decorator: wraps a flow method in `test.step` and captures evidence in `finally` |
| capabilities | `src/capabilities/ui/site-header.ts` | Logo, book link, report link (component, composed into pages) |
| capabilities | `src/capabilities/ui/search-page.ts` | Dropdowns, promotional field, submit |
| capabilities | `src/capabilities/ui/results-page.ts` | Results area |
| capabilities | `src/capabilities/ui/report-issue-page.ts` | Open only |
| capabilities | `src/capabilities/ui/screenshot-evidence.ts` | `EvidenceRecorder` over `Page`: JPEG to `reports/evidence/…`, `step.attach` and Allure attachment |
| flows | `src/flows/search-flow.ts`, `src/flows/navigation-flow.ts` | `SearchFlow`, `NavigationFlow` |
| queries | `src/queries/search-form-query.ts`, `search-outcome-query.ts`, `layout-query.ts`, `location-query.ts` | The four query contracts |
| fixtures | `src/fixtures/base.ts` (exists; engine) | Add the `evidence` fixture (screenshot recorder), the `knownDefects` option (empty by default) and the automatic fixture that applies it |
| fixtures | `src/fixtures/e2e.ts` (exists; MarsAir) | Extends `base.ts`; replace `notWiredYet` with flows and queries; set `knownDefects` from `src/data/known-defects.ts` |
| data | `src/data/known-defects.ts` | Registry: `<case ID> › <test title>` (one row) or `<case ID>` (every test of the case) to bug ID; the case ID is the primary one, and a bare title is not a key |
| platform | `src/platform/reporters.ts`, `src/platform/projects.ts` | Reporter composer; lane composer (bundled, farm, BrowserStack Null Object) |
| platform | `src/platform/allure-known-defects.ts` | Allure reporter extended so a known defect is reported as failed with its bug ID, severity and issue link (D13 report view) |
| platform | `src/platform/allure-known-issues.ts` | Reads the run's Allure results and builds the "Known defects" category and known-issue resolutions for `allurerc.mjs` |
| root | `allurerc.mjs` | Allure 3 config (`historyPath`, `knownIssuesPath`), calling `src/platform/allure-known-issues.ts` |

Dependencies to add, pinned exactly: `allure-playwright`. Because `src/platform/allure-known-defects.ts` relies on `allure-playwright` 3.16.0 internals (`statusToAllureStats` compares `status` with `expectedStatus`, and runtime metadata attachments are read in `onTestEnd`), re-verify the Allure view before upgrading. Browsers for local runs: `npx playwright install chromium firefox` (in containers the image provides them).

## Design rules

- Constructors take only what the layer may import; only the composition roots (`base.ts`, `e2e.ts`, later `api.ts`) call `new`.
- Engine and target app (D21): `base.ts` imports no MarsAir file. `e2e.ts` and `api.ts` extend `test` from `base.ts` and never import `test` or `expect` from `@playwright/test` themselves, so the engine's fixtures always apply.
- `SearchFlow` and `NavigationFlow` receive the `EvidenceRecorder` by injection from the `evidence` fixture; `@step` reads it from the instance. `evidence` is a regular fixture, not an automatic one, so a test that uses no flow never opens a page; `api.ts` overrides it with `NullEvidenceRecorder`.
- The evidence path uses the test's primary case ID: its first `TC-` tag in declaration order; other `TC-` tags are cross-traces.
- `BASE_URL` ends with `/JahirMedina/`; navigate with relative paths without a leading slash (`page.goto('')`), because a leading slash, or a base without the trailing slash, leaves the candidate's instance. T201 found that the server answers `404` for the home page with the trailing slash, so the home page is opened with it stripped (exploration §2).
- The known-defects fixture (automatic, in `base.ts`) reads the `knownDefects` option, calls `testInfo.fail(true, bugId)` and adds an `issue` annotation; spec files never call `test.fail()` directly.
- The type of the `knownDefects` option, which requires a bug ID for every entry, is declared in `src/fixtures/base.ts`. `src/data/known-defects.ts` imports nothing from `src/fixtures/` (data may import only domain). TypeScript checks the registry structurally where `e2e.ts` sets the option, so an entry without a bug ID fails `check:types`.

## Constitution Check

- Expectations belong to the spec (I): no spec or oracle changes. Pass.
- Layers depend one way (III): the file table follows the layer map. Pass.
- Respect the shared host (X): the report form is never submitted; runs stay local until CI exists. Pass.
