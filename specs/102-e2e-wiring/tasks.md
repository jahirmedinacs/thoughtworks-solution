# Tasks: Wiring the end-to-end suite to MarsAir

**Feature**: `102-e2e-wiring` · **Plan**: `plan.md`

## Phase 1: Explore

- [ ] T201 Explore the live app and fill `specs/102-e2e-wiring/exploration.md` from the plan's checklist; list bug candidates for the human to log; never submit the report form
- [ ] T202 Confirm `PROMO_TRIP` shows seats; otherwise update `src/data/trips.ts`

## Phase 2: Core

- [ ] T203 `src/core/evidence.ts`: `EvidenceRecorder` port and `NullEvidenceRecorder`
- [ ] T204 `src/core/step.ts`: `@step` decorator with evidence capture in `finally`
- [ ] T205 Spike: registering a screenshot through `step.attach` and Allure's API yields one attachment per step

## Phase 3: Capabilities, flows, queries

- [ ] T206 `src/capabilities/ui/`: site header, search page, results page, report-issue page, screenshot evidence recorder
- [ ] T207 `src/flows/`: `SearchFlow`, `NavigationFlow`
- [ ] T208 `src/queries/`: search form, search outcome, layout, location
- [ ] T209 Wire the composition roots: the `evidence` fixture in `src/fixtures/base.ts` (engine); flows and queries in `src/fixtures/e2e.ts` (MarsAir, extends `base.ts`); remove every `notWiredYet`

## Phase 4: Reporting and lanes

- [ ] T210 `src/platform/reporters.ts`, `allurerc.mjs`, `allure-playwright` pinned exactly
- [ ] T211 `src/platform/projects.ts`: bundled lane now, farm lane after `101` T118, BrowserStack Null Object

## Phase 5: Known defects

- [ ] T212 `src/data/known-defects.ts` (MarsAir registry); in `src/fixtures/base.ts`, the `knownDefects` option and the automatic fixture calling `testInfo.fail(true, bugId)`; `e2e.ts` sets the option
- [ ] T213 First full local run; triage each failure into a known defect (the human logs the bug, then a registry entry) or a regression

## Phase 6: Ready for

- [ ] T214 API seam (optional): `src/capabilities/api/` (`HttpPort`, adapter on `APIRequestContext`, search-form gateway) and the API fixture set `src/fixtures/api.ts`, extending `base.ts` with `NullEvidenceRecorder` as `evidence`
