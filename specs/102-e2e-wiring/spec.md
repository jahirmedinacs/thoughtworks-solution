# Feature Specification: Wiring the end-to-end suite to MarsAir

**Feature**: `102-e2e-wiring` · **Created**: 2026-12-21 · **Status**: Not started
**Depends on**: `101-toolchain` Phase 1 (done). Runs locally first; runs through the runner image once `101` T114 and T117 are done.

## User Scenarios & Testing

### User Story 1 - Explore and record the live app (Priority: P1)

Before any page object exists, the structure of the live app is recorded: accessible names, URLs, where each message renders, and which elements are links.

**Why this priority**: every locator and every query depends on it; guessing would break principle III and the "never invent" rule.
**Independent Test**: `exploration.md` answers every question in its checklist.

**Acceptance Scenarios**:

1. **Given** the home page, **When** it is explored, **Then** `exploration.md` records the accessible names of both dropdowns, the promotional-code field and the submit control.
2. **Given** the report-an-issue page, **When** it is explored, **Then** it is opened and described, and its form is never submitted.
3. **Given** `PROMO_TRIP`, **When** it is searched by hand, **Then** it shows seats, or `src/data/trips.ts` is updated to a pair that does.

### User Story 2 - Implement the contracts (Priority: P1)

Capabilities, flows and queries implement `src/fixtures/contracts.ts`, and `src/fixtures/e2e.ts` wires them, so the four specs run unchanged.

**Independent Test**: a local run shows no "is not wired yet" error; every failure is an assertion against an oracle.

**Acceptance Scenarios**:

1. **Given** wired fixtures, **When** the suite runs, **Then** no spec file has changed and no failure comes from wiring.

### User Story 3 - Evidence at every step (Priority: P1)

Each flow method is a step that leaves a screenshot, registered with Playwright and Allure while the step is open (D14).

**Independent Test**: the number of evidence screenshots on disk equals the image attachments in `allure-results`.

### User Story 4 - Reporters and lanes (Priority: P2)

The platform composes reporters (list, HTML, JSON, blob, Allure) and projects by lane: bundled now, farm once `101` T118 is done, BrowserStack as a Null Object.

**Independent Test**: one run produces `reports/allure-results`, a JSON report the traceability gate reads, and a blob report for merging.

### User Story 5 - Known defects (Priority: P2)

Each failing test that exposes a bug the human has logged is registered once in `src/data/known-defects.ts`; an automatic fixture marks it as an expected failure with its bug ID (D13).

**Independent Test**: with a registry entry, the test reports as an expected failure carrying the bug ID, and appears in Allure as failed under "Known defects" with its bug ID, severity and issue link; when the bug is fixed, it turns red.

### User Story 6 - API seam (Priority: P3, ready for)

The HTTP layer sends the search form request directly and maps the HTML response to the same `SearchOutcome`, so UI and API tests share one oracle.

**Independent Test**: an API fixture set exists; no API test is required for the submission.

## Requirements

- **FR-201**: Implement every interface in `src/fixtures/contracts.ts`; spec files do not change.
- **FR-202**: Locators are role- or label-based and live only in `src/capabilities`; no CSS or XPath, no fixed waits.
- **FR-203**: Flows never assert, queries never act, only `src/fixtures` creates concrete classes.
- **FR-204**: `SearchFlow.forTrip` starts from the home page every time (C3), selects both labels (including `Select...`), types the promotional code when given, and submits.
- **FR-205**: `SearchOutcomeQuery.read` returns `normalizeText` of the results area only.
- **FR-206**: `LayoutQuery.read` returns boxes relative to the viewport with the page scrolled to the top; `LocationQuery.isHome` checks the base path and the presence of the search form.
- **FR-207**: Every flow method is a `@step`; evidence follows D14, filed under the test's primary case ID (its first `TC-` tag).
- **FR-208**: No code submits the report-an-issue form; `NavigationFlow` only opens that page.
- **FR-209**: The known-defects registry is typed so that a bug ID is required for every entry.
- **FR-210**: Reporters write under `reports/`: `allure-results`, `results.json`, `blob-report`, `html-report`.
- **FR-211**: A known defect appears in Allure as failed with its bug ID, severity and issue link under the "Known defects" category, while a failure with no logged bug appears under "Unexpected failures"; Playwright's verdict and exit status stay unchanged (D13).

## Success Criteria

- **SC-201**: No "is not wired yet" error remains.
- **SC-202**: Every failing test is either a registered known defect with a bug ID or a reported regression.
- **SC-203**: Evidence screenshots on disk equal image attachments in Allure.
- **SC-204**: `mise run check:trace` still passes, with no spec file changed.
