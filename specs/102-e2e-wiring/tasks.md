# Tasks: Wiring the end-to-end suite to MarsAir

**Feature**: `102-e2e-wiring` · **Plan**: `plan.md`

## Phase 1: Explore

- [x] T201 Explore the live app and fill `specs/102-e2e-wiring/exploration.md` from the plan's checklist; list bug candidates for the human to log; never submit the report form
- [x] T202 Confirm `PROMO_TRIP` shows seats; otherwise update `src/data/trips.ts`

## Phase 2: Core

- [x] T203 `src/core/evidence.ts`: `EvidenceRecorder` port and `NullEvidenceRecorder`
- [x] T204 `src/core/step.ts`: `@step` decorator with evidence capture in `finally`
- [x] T205 Spike: registering a screenshot through `step.attach` and Allure's API yields one attachment per step

## Phase 3: Capabilities, flows, queries

- [x] T206 `src/capabilities/ui/`: site header, search page, results page, report-issue page, screenshot evidence recorder
- [x] T207 `src/flows/`: `SearchFlow`, `NavigationFlow`
- [x] T208 `src/queries/`: search form, search outcome, layout, location
- [x] T209 Wire the composition roots: the `evidence` fixture in `src/fixtures/base.ts` (engine); flows and queries in `src/fixtures/e2e.ts` (MarsAir, extends `base.ts`); remove every `notWiredYet`

## Phase 4: Reporting and lanes

- [x] T210 `src/platform/reporters.ts`, `allurerc.mjs`, `allure-playwright` pinned exactly
- [x] T211 `src/platform/projects.ts`: bundled lane now, farm lane after `101` T118, BrowserStack Null Object

## Phase 5: Known defects

- [x] T212 `src/data/known-defects.ts` (MarsAir registry); in `src/fixtures/base.ts`, the `knownDefects` option and the automatic fixture calling `testInfo.fail(true, bugId)`; `e2e.ts` sets the option
  - Extended 2026-12-21 (D13 report view, D14 Allure adapter): each registry entry carries its tracker severity and page; `src/core/known-defect.ts` holds the shared names; `src/platform/allure-known-defects.ts` reports a known defect to Allure as failed with its bug ID, severity and issue link; `src/platform/allure-known-issues.ts`, called by `allurerc.mjs`, derives the known-issue resolutions and the "Known defects" category from the run's results.
- [x] T213 First full local run; triage each failure into a known defect (the human logs the bug, then a registry entry) or a regression
  - Done 2026-12-21: no regressions; 10 bugs logged by the human as MARSAIR-1 to MARSAIR-10 (`exploration.md` §9–§10); 75 registry keys for bugs 1-8; the full every-row run is green (448 tests: 168 passed, 280 known defects).

## Phase 6: Ready for

- [ ] T214 API seam (optional): `src/capabilities/api/` (`HttpPort`, adapter on `APIRequestContext`, search-form gateway) and the API fixture set `src/fixtures/api.ts`, extending `base.ts` with `NullEvidenceRecorder` as `evidence`
