# Directory Structure
```
src/
  capabilities/
    ui/
      report-issue-page.ts
      results-page.ts
      screenshot-evidence.ts
      search-page.ts
      site-header.ts
  core/
    evidence.ts
    known-defect.ts
    step.ts
  data/
    known-defects.ts
    promo-codes.ts
    random.ts
    site-pages.ts
    trips.ts
  domain/
    geometry.ts
    promo-code.ts
    schedule.ts
    search-outcome.ts
    text.ts
    trip.ts
  fixtures/
    base.ts
    contracts.ts
    e2e.ts
  flows/
    navigation-flow.ts
    search-flow.ts
  platform/
    allure-known-defects.ts
    allure-known-issues.ts
    config.ts
    projects.ts
    reporters.ts
  queries/
    layout-query.ts
    location-query.ts
    search-form-query.ts
    search-outcome-query.ts
tests/
  e2e/
    home-navigation.spec.ts
    promo-codes.spec.ts
    return-dates.spec.ts
    search-flow.spec.ts
tools/
  agent-context.ts
  agent-sync.ts
  check-assertions.ts
  container.ts
  doctor.ts
  generate-promo-codes.ts
  publish-report.ts
playwright.config.ts
```

# Files

## File: src/capabilities/ui/report-issue-page.ts
```typescript
/**
 * MarsAir "Report an issue" page capability (specs/102-e2e-wiring T206, Constitution Principle X).
 *
 * Open-only by design: exposes no form-fill or submit methods so automation can never submit
 * the shared recruiting host's issue tracker.
 */
import type { Page } from '@playwright/test';
⋮----
export interface ReportIssuePageCapability {
  open(): Promise<void>;
}
⋮----
open(): Promise<void>;
⋮----
export class ReportIssuePage implements ReportIssuePageCapability
⋮----
constructor(page: Page)
⋮----
async open(): Promise<void>
```

## File: src/capabilities/ui/results-page.ts
```typescript
/**
 * MarsAir search results page capability (specs/102-e2e-wiring T206, exploration.md #3-#4).
 *
 * Reads only the results area message paragraphs via role locators (filtering out the Back link
 * paragraph) and normalises whitespace (FR-205).
 */
import type { Page } from '@playwright/test';
import type { SearchOutcome } from '@domain/search-outcome';
import { normalizeText } from '@domain/text';
⋮----
export interface ResultsPageCapability {
  readOutcome(): Promise<SearchOutcome>;
}
⋮----
readOutcome(): Promise<SearchOutcome>;
⋮----
export class ResultsPage implements ResultsPageCapability
⋮----
constructor(page: Page)
⋮----
async readOutcome(): Promise<SearchOutcome>
```

## File: src/capabilities/ui/screenshot-evidence.ts
```typescript
/**
 * Playwright screenshot EvidenceRecorder (specs/102-e2e-wiring T206, D14, D21 Engine).
 *
 * Writes full-page JPEGs under:
 *   reports/evidence/<case-id>/<variant>/<project>/attempt-<n>/<NN>-<step>.jpg
 * and attaches each screenshot to the currently open Playwright step via `step.attach(...)`,
 * which both Playwright HTML and allure-playwright capture at step level (1 attachment per step).
 *
 * `<variant>` is the title-path slug cut at 60 characters, then `-` and the first 8 hex characters
 * of the SHA-1 of the uncut title path, so data-driven rows with long, similar titles never share
 * a folder. A screenshot that cannot be taken adds an `evidence-missing` test annotation (D14).
 */
import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Page, TestInfo } from '@playwright/test';
import type { EvidenceRecorder, StepAttachmentTarget } from '@core/evidence';
⋮----
export type StepExecutor = <T>(title: string, body: (step: StepAttachmentTarget) => Promise<T>) => Promise<T>;
⋮----
const slug = (value: string, maxLen = 80): string =>
⋮----
/** One rule for every test: a readable prefix plus a short hash of the full title path. */
const variantOf = (titlePath: string): string =>
⋮----
const primaryCaseId = (tags: readonly string[]): string =>
⋮----
export class ScreenshotEvidenceRecorder implements EvidenceRecorder
⋮----
constructor(page: Page, testInfo: TestInfo, executeStep: StepExecutor)
⋮----
async runStep<T>(title: string, action: () => Promise<T>): Promise<T>
⋮----
/**
   * Runs in `finally`, so it never throws: an error here would replace the step's own error.
   * A screenshot that cannot be taken leaves an `evidence-missing` annotation instead (principle VI).
   */
private async capture(title: string, stepTarget: StepAttachmentTarget): Promise<void>
⋮----
private recordMissing(title: string, reason: string): void
```

## File: src/capabilities/ui/search-page.ts
```typescript
/**
 * MarsAir search (home) page capability (specs/102-e2e-wiring T206, exploration.md #1-#2).
 *
 * Role-based locators only. Strips the trailing slash when opening home because the live server
 * returns HTTP 200 on `/JahirMedina` and HTTP 404 on `/JahirMedina/` (exploration.md #2).
 */
import type { Locator, Page } from '@playwright/test';
import { normalizeText } from '@domain/text';
import type { SiteHeaderCapability } from './site-header.ts';
⋮----
export interface SearchPageCapability {
  readonly header: SiteHeaderCapability;
  openHome(): Promise<void>;
  selectDeparting(label: string): Promise<void>;
  selectReturning(label: string): Promise<void>;
  fillPromoCode(code: string): Promise<void>;
  submit(): Promise<void>;
  readFieldNames(): Promise<string[]>;
  readDepartureOptions(): Promise<string[]>;
  readReturnOptions(): Promise<string[]>;
  isHome(): Promise<boolean>;
}
⋮----
openHome(): Promise<void>;
selectDeparting(label: string): Promise<void>;
selectReturning(label: string): Promise<void>;
fillPromoCode(code: string): Promise<void>;
submit(): Promise<void>;
readFieldNames(): Promise<string[]>;
readDepartureOptions(): Promise<string[]>;
readReturnOptions(): Promise<string[]>;
isHome(): Promise<boolean>;
⋮----
export class SearchPage implements SearchPageCapability
⋮----
constructor(page: Page, baseUrl: string, header: SiteHeaderCapability)
⋮----
private get departing(): Locator
⋮----
private get returning(): Locator
⋮----
private get promoCode(): Locator
⋮----
private get searchButton(): Locator
⋮----
async openHome(): Promise<void>
⋮----
async selectDeparting(label: string): Promise<void>
⋮----
async selectReturning(label: string): Promise<void>
⋮----
async fillPromoCode(code: string): Promise<void>
⋮----
async submit(): Promise<void>
⋮----
async readFieldNames(): Promise<string[]>
⋮----
async readDepartureOptions(): Promise<string[]>
⋮----
async readReturnOptions(): Promise<string[]>
⋮----
async isHome(): Promise<boolean>
```

## File: src/capabilities/ui/site-header.ts
```typescript
/**
 * Site header / global navigation component (specs/102-e2e-wiring T206, exploration.md #5-#7).
 * Composed into page objects — no BasePage inheritance.
 */
import type { Locator, Page } from '@playwright/test';
import type { Box, Viewport } from '@domain/geometry';
⋮----
export interface SiteHeaderCapability {
  clickLogo(): Promise<void>;
  clickBookLink(): Promise<void>;
  readLayout(): Promise<{
    readonly viewport: Viewport;
    readonly bookLink: Box | null;
    readonly logo: Box | null;
    readonly reportLink: Box | null;
  }>;
}
⋮----
clickLogo(): Promise<void>;
clickBookLink(): Promise<void>;
readLayout(): Promise<
⋮----
export class SiteHeader implements SiteHeaderCapability
⋮----
constructor(page: Page)
⋮----
private get logo(): Locator
⋮----
private get bookLink(): Locator
⋮----
private get reportLink(): Locator
⋮----
async clickLogo(): Promise<void>
⋮----
async clickBookLink(): Promise<void>
⋮----
async readLayout(): Promise<{
    readonly viewport: Viewport;
    readonly bookLink: Box | null;
    readonly logo: Box | null;
    readonly reportLink: Box | null;
  }>
⋮----
// FR-206: boxes are measured relative to the viewport with the page scrolled to the top.
⋮----
private async boxOf(locator: Locator): Promise<Box | null>
```

## File: src/core/evidence.ts
```typescript
/**
 * Evidence port and step-runner port (specs/102-e2e-wiring T203, D14, D21 Engine).
 *
 * Pure TypeScript kernel: imports nothing from @playwright/test or target-app layers.
 * Concrete adapters (Playwright test.step + JPEG screenshot capture) are wired in src/fixtures/base.ts.
 */
⋮----
export interface StepAttachmentTarget {
  attach(name: string, options: { readonly path: string; readonly contentType: string }): Promise<void>;
}
⋮----
attach(name: string, options:
⋮----
export interface EvidenceRecorder {
  /** Wrap an action in a named step and capture evidence inside `finally`, even if the action throws. */
  runStep<T>(title: string, action: () => Promise<T>): Promise<T>;
}
⋮----
/** Wrap an action in a named step and capture evidence inside `finally`, even if the action throws. */
runStep<T>(title: string, action: ()
⋮----
/** Null Object recorder for API tests or runs without a browser page (D14, D21). */
export class NullEvidenceRecorder implements EvidenceRecorder
⋮----
async runStep<T>(_title: string, action: () => Promise<T>): Promise<T>
```

## File: src/core/known-defect.ts
```typescript
/**
 * Known-defect vocabulary (D13, D21 Engine): the names shared by the fixture that marks a
 * test (src/fixtures/base.ts), the Allure adapter (src/platform/allure-known-defects.ts) and
 * the Allure rule builder (src/platform/allure-known-issues.ts, loaded by allurerc.mjs), so no
 * name is written twice. Plain Node loads this file through allurerc.mjs, which is why it must
 * import nothing (the core layer's rule, checked by check:arch).
 */
⋮----
/** Severity on Allure's scale; a target app maps its tracker's own scale to it. */
export type DefectSeverity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';
⋮----
/**
 * Test annotations that carry a known defect to every reporter. The bug ID itself travels in
 * Playwright's own `fail` annotation, which `testInfo.fail(true, bugId)` adds.
 */
⋮----
/** `<bug ID>: <summary>`, or the bug ID alone. */
⋮----
/** Absolute address of the bug in its tracker. */
⋮----
/** Allure labels and tag set on a known defect's result; allure-known-issues.ts reads them back. */
```

## File: src/core/step.ts
```typescript
/**
 * `@step` decorator for flow methods (specs/102-e2e-wiring T204, D14, D21 Engine).
 *
 * Wraps each decorated async flow method through the instance's injected `EvidenceRecorder`,
 * so every flow action runs inside a named step and records screenshot evidence in `finally`
 * (including on failure) without any `@playwright/test` import in `src/core/`.
 */
import type { EvidenceRecorder } from './evidence.ts';
⋮----
export interface HasEvidence {
  readonly evidence: EvidenceRecorder;
}
⋮----
type AsyncMethod<This, Args extends unknown[], Return> = (this: This, ...args: Args) => Promise<Return>;
⋮----
export function step<This extends HasEvidence, Args extends unknown[], Return>(
  title?: string | ((...args: Args) => string),
)
```

## File: src/data/known-defects.ts
```typescript
/**
 * Known defects registry for MarsAir (specs/102-e2e-wiring T212, D13, D21 Target app).
 *
 * Imports nothing from src/fixtures/ (data layer may import only domain). TypeScript checks
 * structural assignability against `KnownDefects` where src/fixtures/e2e.ts passes this
 * registry to the engine's `knownDefects` option, so every entry requires a `bugId`.
 *
 * Exactly two key forms (D13, keys), matched in this order:
 *   - `<case ID> › <test title>`, e.g. 'TC-US2-01 › promo "JJ5-OPQ-320"': one row of a case;
 *   - `<case ID>`, e.g. 'TC-US3-01': every test of the case, when all of them fail.
 * The case ID is the test's primary one (its first TC- tag). A bare title is not a key:
 * titles repeat across cases. Limit: two tests of one case with the same title (TC-US3-01 has
 * one per viewport) share a row key.
 * One defect object can be shared by many keys, so a bug's ID and summary are written once.
 * Populate entries ONLY after a human logs the bug in MarsAir's "Report an issue" tracker.
 *
 * Each bug also carries its tracker severity and its tracker page, which the reports show (D13).
 * Bug IDs are the tracker's issue numbers (`MARSAIR-<n>` = /JahirMedina/report/<n>), logged 2026-12-21;
 * keys derived from the full every-row run triaged in specs/102-e2e-wiring/exploration.md §10.
 * Bugs 9 (reflected HTML injection) and 10 (trailing-slash 404) have no running test, so no key.
 */
/** The tracker's severities, as logged, on the engine's (Allure's) scale. */
⋮----
type TrackerSeverity = keyof typeof SEVERITY;
⋮----
export type MarsAirDefect = {
  readonly bugId: string;
  readonly summary: string;
  readonly severity: (typeof SEVERITY)[TrackerSeverity];
  /** The bug's page in the tracker, relative to the base URL. */
  readonly url: string;
};
⋮----
/** The bug's page in the tracker, relative to the base URL. */
⋮----
const bug = (n: number, severity: TrackerSeverity, summary: string): MarsAirDefect =>
⋮----
// TC-US1-02: bug 2 (whole case)
⋮----
// TC-US1-03: bug 2 (whole case)
⋮----
// TC-US1-06: bug 2
⋮----
// TC-US1-08: bug 1
⋮----
// TC-US2-01: bug 3
⋮----
// TC-US2-02: bug 3
⋮----
// TC-US2-03: bug 3 (whole case)
⋮----
// TC-US2-04: bug 3 (whole case)
⋮----
// TC-US2-06: bug 5 (whole case)
⋮----
// TC-US2-07: bug 4 (whole case)
⋮----
// TC-US2-08: bug 4
⋮----
// TC-US2-09: bug 4
⋮----
// TC-US2-10: bug 4
⋮----
// TC-US2-11: bug 4
⋮----
// TC-US2-12: bug 4 (whole case)
⋮----
// TC-US3-01: bug 6 (whole case)
⋮----
// TC-US3-02: bug 6 (whole case)
⋮----
// TC-US3-03: bug 7 (whole case)
⋮----
// TC-US4-03: bug 8 (whole case)
⋮----
// TC-US4-04: bug 8 (whole case)
⋮----
// TC-US4-06: bug 8
```

## File: src/data/promo-codes.ts
```typescript
/**
 * The pre-generated promotional-code dataset, validated with Zod at load time.
 * Regenerate it with `mise run data:promo`; never edit the JSON by hand.
 */
import { z } from 'zod';
import raw from './promo-codes.dataset.json' with { type: 'json' };
import { pickFrom } from './random.ts';
⋮----
export type PromoCode = z.infer<typeof PromoCodeSchema>;
export type PromoSubset = z.infer<typeof PromoSubsetSchema>;
⋮----
/** The codes one run exercises: every code when `pickAll` (nightly) or the subset says 'all', else a seeded sample. */
export const pickCodes = (subset: PromoSubset, rand: () => number, pickAll: boolean): PromoCode[] =>
```

## File: src/data/random.ts
```typescript
/** Seeded PRNG (mulberry32): the same seed gives the same sequence on every worker and every machine. */
export function mulberry32(seed: number): () => number
⋮----
/** An independent stream per spec file, so adding a test in one file never changes another file's sample. */
export function seededStream(seed: number, name: string): () => number
⋮----
let hash = 0x811c9dc5; // FNV-1a
⋮----
/** Picks n distinct items without touching the source (partial Fisher-Yates). */
export function sample<T>(items: readonly T[], n: number, rand: () => number): T[]
⋮----
/** Every item when `all` (nightly, PICK_ALL=1), otherwise a seeded sample of n. */
export const pickFrom = <T>(items: readonly T[], n: number, rand: () => number, all: boolean): T[] =>
```

## File: src/data/site-pages.ts
```typescript
import type { TripSelection } from '@domain/trip';
import { ALWAYS_IMPOSSIBLE_TRIP, ALWAYS_SEARCHABLE_TRIP, PROMO_TRIP } from './trips.ts';
⋮----
/** How a navigation flow reaches a page. The report page is only opened, never submitted. */
export type Visit =
  | { readonly kind: 'home' }
  | { readonly kind: 'search'; readonly trip: TripSelection; readonly promoCode?: string }
  | { readonly kind: 'report-issue' };
⋮----
export type SitePage = { readonly name: string; readonly visit: Visit };
⋮----
/** C2: "anywhere on the site" means these pages. The problem-definition page is exercise documentation, not the site. */
⋮----
/** C1: "prominent" is checked at a common desktop size and a common phone size. */
```

## File: src/data/trips.ts
```typescript
import {
  PLACEHOLDER,
  classifyTrip,
  isPast,
  resolveLabel,
  type FlightMonth,
  type Today,
  type TripClass,
} from '@domain/schedule';
import type { TripSelection } from '@domain/trip';
⋮----
/** The labels the live dropdowns offer (read from the home page on 2026-12-20), placeholder excluded. */
⋮----
export type TripPair = TripSelection & { readonly group: TripClass };
⋮----
const flight = (label: string, today: Today): FlightMonth =>
⋮----
/** All 36 departure and return pairs, each classified by the schedule oracle (B2, B3). */
export const allTripPairs = (today: Today): TripPair[] =>
⋮----
const departsInPast = (pair: TripPair, today: Today): boolean =>
const longEnough = (pair: TripPair): boolean =>
⋮----
/** Pairs of one class. Valid-length classes leave out past departures, which TC-US1-06 covers on their own. */
export const tripsIn = (group: TripClass, today: Today): TripPair[] =>
⋮----
/** Valid length, future departure: the page must show one of the two seat messages (B5). */
export const searchableTrips = (today: Today): TripPair[] =>
⋮----
/** Valid length but the departure month has passed: never reported as available (B4). */
export const pastDepartureTrips = (today: Today): TripPair[] =>
⋮----
/** Impossible schedules regardless of today: return before, in the same month as, or under 12 months after departure. */
export const impossibleTrips = (today: Today): TripPair[] =>
⋮----
/** The 13 searches with a placeholder left on one or both sides (B6). */
⋮----
/**
 * Fixed pairs whose meaning never depends on today:
 * "July (next year)" is always in the future, and +12 / +5 months never change class.
 */
⋮----
/**
 * The trip every promo-code test searches with, so only the promotional message varies.
 * Confirmed live in specs/102-e2e-wiring/exploration.md (T202): the only valid-length pair showing seats.
 */
```

## File: src/domain/geometry.ts
```typescript
/** Element positions as the page reports them, in CSS pixels from the top-left of the viewport. */
export type Box = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
export type Viewport = { readonly width: number; readonly height: number };
⋮----
/** C1: fully visible without scrolling. A missing or zero-size element is never visible. */
export const isFullyInViewport = (box: Box | null, viewport: Viewport): boolean =>
⋮----
/** C4: "top left" means entirely inside the viewport's top-left quarter. */
export const isInTopLeftQuarter = (box: Box | null, viewport: Viewport): boolean =>
⋮----
/** Two elements overlap when their boxes share any area. */
export const overlaps = (a: Box | null, b: Box | null): boolean =>
```

## File: src/domain/promo-code.ts
```typescript
/**
 * Promotional codes (Story 2) as this suite interprets them.
 *
 * The rules (R1-R6), our assumptions (A1-A7) and the questions they raise for the
 * stakeholder live in specs/002-promo-codes/interpretation.md. This module is the
 * single executable form of that interpretation: the test oracle.
 *
 * Relative imports carry the .ts extension so tools/ can run this module under plain Node.
 */
import { normalizeText } from './text.ts'; // A6
⋮----
/** R1 + A1: two uppercase letters, the discount digit, hyphen, three uppercase letters, hyphen, three digits. */
⋮----
export type RejectReason = 'format' | 'zero-discount' | 'checksum';
⋮----
export type PromoVerdict =
  | { readonly kind: 'absent' }
  | { readonly kind: 'applied'; readonly discountPercent: number; readonly message: string }
  | { readonly kind: 'rejected'; readonly reason: RejectReason; readonly message: string };
⋮----
/** R4: the check digit is the sum of the three other digits, modulo 10. */
export const checkDigit = (discount: number, random1: number, random2: number): number =>
⋮----
/** Judges one input exactly as typed (A2: no trimming, no case folding). */
export function evaluatePromo(input: string): PromoVerdict
⋮----
if (input === '') return { kind: 'absent' }; // A5
⋮----
const reject = (reason: RejectReason): PromoVerdict =>
⋮----
message: normalizeText(`Sorry, code ${input} is not valid`), // R6 + A7
⋮----
const digitAt = (index: number): number =>
⋮----
if (discount === 0) return reject('zero-discount'); // A3
⋮----
const percent = discount * 10; // R3
⋮----
message: `Promotional code ${input} used: ${percent}% discount!`, // R5
⋮----
/** What the result page should show for this input: the promo message, or null when none is expected. */
export const expectedPromoMessage = (input: string): string | null =>
```

## File: src/domain/schedule.ts
```typescript
/**
 * Flight schedule (Stories 1 and 4) as this suite interprets it.
 *
 * Assumptions B1-B7 and the questions they raise: specs/001-search-flow/interpretation.md
 * and specs/004-return-dates/interpretation.md. Everything here works in whole months,
 * because the dropdowns only offer months.
 */
⋮----
/** The current month, captured once per run (TEST_TODAY) so a run never straddles a month change. */
export type Today = { readonly year: number; readonly month: number };
export type FlightMonth = { readonly year: number; readonly month: 7 | 12 };
export type TripClass = 'before' | 'same' | 'short' | 'boundary' | 'long';
⋮----
export const todayFrom = (isoDate: string): Today =>
⋮----
const monthIndex = (m: { year: number; month: number }): number =>
export const monthsBetween = (from: { year: number; month: number }, to: { year: number; month: number }): number =>
⋮----
// B1: labels are relative to the current calendar year.
⋮----
export function labelOf(flight: FlightMonth, today: Today): string
⋮----
/** The flight month a label stands for, or null for the placeholder or an unknown label. */
export function resolveLabel(label: string, today: Today): FlightMonth | null
⋮----
/** B2 + B3: whole months between departure and return decide the class; exactly 12 is valid. */
export function classifyTrip(departure: FlightMonth, ret: FlightMonth): TripClass
⋮----
/** B4: a month before the current month is in the past; the current month is still searchable. */
export const isPast = (flight: FlightMonth, today: Today): boolean =>
⋮----
/** B4: every July and December from the current month to 24 months ahead, inclusive, in order. */
export function searchableFlights(today: Today): FlightMonth[]
⋮----
/** What each dropdown should offer today: the placeholder, then the searchable months. */
export const expectedOptions = (today: Today): string[] =>
⋮----
export type SearchExpectation =
  | { readonly kind: 'impossible-schedule' } // B3, B7
  | { readonly kind: 'not-available' } // B4 past departure, B6 incomplete search
  | { readonly kind: 'searchable' }; // B5: available or sold out; which one is hidden state
⋮----
| { readonly kind: 'impossible-schedule' } // B3, B7
| { readonly kind: 'not-available' } // B4 past departure, B6 incomplete search
| { readonly kind: 'searchable' }; // B5: available or sold out; which one is hidden state
⋮----
/** The oracle for one search. The schedule rule wins over everything else. */
export function expectSearch(departing: string, returning: string, today: Today): SearchExpectation
```

## File: src/domain/search-outcome.ts
```typescript
/**
 * Reading a search result. The page structure is unknown to the domain, so a result is
 * the normalised text of the results area, and verdicts come from the exact acceptance-
 * criteria wording (the criteria win over the mockup when they disagree).
 */
⋮----
/** Exact wording from the acceptance criteria of Stories 1 and 4. */
⋮----
/** What the results query returns: the results area's text, whitespace-normalised. */
export type SearchOutcome = { readonly text: string };
⋮----
export type SeatVerdict = 'available' | 'sold-out' | 'impossible-schedule' | 'none' | 'conflict';
⋮----
/** One verdict per page: 'conflict' when more than one of the known messages shows. */
export function seatVerdictOf(text: string): SeatVerdict
⋮----
/** Any part of the seats-available message, in any wording or case: its opening or its phone number. */
⋮----
/** True when any part of the seats-available message shows, in any wording (D25): cases that forbid seats use this, not the exact verdict. */
export const showsSeatsMessage = (text: string): boolean =>
⋮----
/**
 * B8 (D25): customer-facing text is legally binding. When any part of the seats message shows,
 * the whole acceptance-criteria sentence must show, word for word and in one piece.
 * A result with no seats message at all satisfies this rule.
 */
export const seatsMessageIsExact = (text: string): boolean =>
⋮----
/** The promotional-code message on the page, or null when there is none. */
export const promoMessageIn = (text: string): string | null =>
```

## File: src/domain/text.ts
```typescript
/** Browsers collapse whitespace when rendering, so page text is compared after the same normalisation. */
export const normalizeText = (text: string): string =>
```

## File: src/domain/trip.ts
```typescript
/** A search as the user makes it: the visible labels picked in the two dropdowns. */
export type TripSelection = {
  readonly departing: string;
  readonly returning: string;
};
```

## File: src/fixtures/base.ts
```typescript
/**
 * Engine composition root (D21, specs/102-e2e-wiring T209 & T212):
 * what every target app's suite shares, and nothing app-specific.
 *
 * - Regular fixture `evidence`: instantiated only when a test asks for a flow; API fixture
 *   sets override it with `NullEvidenceRecorder` so API tests never open a browser page (D14).
 * - Option `knownDefects` + automatic fixture `applyKnownDefects`: marks tests matching a
 *   logged bug ID as expected failures (`testInfo.fail(true, bugId)`) with an `issue`
 *   annotation, plus the bug's severity and address when the registry gives them, without
 *   importing any target-app data here (D13, D21). The annotations reach every reporter;
 *   src/platform/allure-known-defects.ts turns them into Allure's known-issue view. A key is
 *   `<case ID> › <test title>` (one row) or `<case ID>` (every test of the case), where the
 *   case ID is the primary one; a bare title is never a key, because titles repeat across cases.
 */
import { test as base, expect } from '@playwright/test';
import { ScreenshotEvidenceRecorder } from '@capabilities/ui/screenshot-evidence';
import type { EvidenceRecorder } from '@core/evidence';
import { DEFECT_ANNOTATION, type DefectSeverity } from '@core/known-defect';
import { runSettings } from '@platform/config';
⋮----
/** Per-run values any spec may need at collection time, before a fixture exists. */
export type RunContext = typeof runSettings;
⋮----
export type KnownDefectEntry = {
  readonly bugId: string;
  readonly summary?: string;
  readonly severity?: DefectSeverity;
  /** The bug's page in its tracker: absolute, or relative to the run's base URL. */
  readonly url?: string;
};
⋮----
/** The bug's page in its tracker: absolute, or relative to the run's base URL. */
⋮----
export type KnownDefects = Readonly<Record<string, KnownDefectEntry>>;
⋮----
export type EngineFixtures = {
  knownDefects: KnownDefects;
  evidence: EvidenceRecorder;
  applyKnownDefects: void;
};
⋮----
const primaryCaseId = (tags: readonly string[]): string | undefined =>
```

## File: src/fixtures/contracts.ts
```typescript
/**
 * What the e2e specs may ask for. The scaffold implements these with page objects
 * (capabilities), flows and queries; the specs depend only on these shapes.
 */
import type { SitePage } from '@data/site-pages';
import type { Box, Viewport } from '@domain/geometry';
import type { SearchOutcome } from '@domain/search-outcome';
import type { TripSelection } from '@domain/trip';
⋮----
/** Commands. Each search starts from the home page, so tests never depend on where the last step left them. */
export interface SearchFlow {
  forTrip(trip: TripSelection, options?: { readonly promoCode?: string }): Promise<void>;
}
⋮----
forTrip(trip: TripSelection, options?:
⋮----
export interface NavigationFlow {
  open(page: SitePage): Promise<void>;
  clickBookLink(): Promise<void>;
  clickLogo(): Promise<void>;
}
⋮----
open(page: SitePage): Promise<void>;
clickBookLink(): Promise<void>;
clickLogo(): Promise<void>;
⋮----
/** Queries: read-only, return domain values. */
export interface SearchFormQuery {
  /** Accessible names of the form's fields, in page order. */
  fieldNames(): Promise<string[]>;
  departureOptions(): Promise<string[]>;
  returnOptions(): Promise<string[]>;
}
⋮----
/** Accessible names of the form's fields, in page order. */
fieldNames(): Promise<string[]>;
departureOptions(): Promise<string[]>;
returnOptions(): Promise<string[]>;
⋮----
export interface SearchOutcomeQuery {
  read(): Promise<SearchOutcome>;
}
⋮----
read(): Promise<SearchOutcome>;
⋮----
export type LayoutSnapshot = {
  readonly viewport: Viewport;
  readonly bookLink: Box | null;
  readonly logo: Box | null;
  readonly reportLink: Box | null;
};
⋮----
export interface LayoutQuery {
  read(): Promise<LayoutSnapshot>;
}
⋮----
read(): Promise<LayoutSnapshot>;
⋮----
export interface LocationQuery {
  /** C3: true when the page is the search form at the candidate's base path. */
  isHome(): Promise<boolean>;
}
⋮----
/** C3: true when the page is the search form at the candidate's base path. */
isHome(): Promise<boolean>;
⋮----
export type E2EFixtures = {
  search: SearchFlow;
  navigation: NavigationFlow;
  form: SearchFormQuery;
  outcome: SearchOutcomeQuery;
  layout: LayoutQuery;
  location: LocationQuery;
};
```

## File: src/fixtures/e2e.ts
```typescript
/**
 * MarsAir composition root (specs/102-e2e-wiring T209 & T212):
 * extends the engine's `test` and `runContext` from base.ts, instantiates concrete UI
 * capabilities, flows and queries, and passes MarsAir's `KNOWN_DEFECTS` registry into the
 * engine's `knownDefects` option.
 */
import { ReportIssuePage } from '@capabilities/ui/report-issue-page';
import { ResultsPage } from '@capabilities/ui/results-page';
import { SearchPage } from '@capabilities/ui/search-page';
import { SiteHeader } from '@capabilities/ui/site-header';
import { KNOWN_DEFECTS } from '@data/known-defects';
import { todayFrom, type Today } from '@domain/schedule';
import { NavigationFlow } from '@flows/navigation-flow';
import { SearchFlow } from '@flows/search-flow';
import { LayoutQuery } from '@queries/layout-query';
import { LocationQuery } from '@queries/location-query';
import { SearchFormQuery } from '@queries/search-form-query';
import { SearchOutcomeQuery } from '@queries/search-outcome-query';
import {
  test as engineTest,
  expect,
  runContext as engineRunContext,
  type RunContext as EngineRunContext,
} from './base.ts';
import type { E2EFixtures } from './contracts.ts';
⋮----
/** The engine's run context plus MarsAir's month model, which the schedule oracle judges dates against. */
export type RunContext = EngineRunContext & { readonly today: Today };
```

## File: src/flows/navigation-flow.ts
```typescript
/**
 * Navigation flow (specs/102-e2e-wiring T207, Command side — never asserts).
 *
 * Opens any page in the site set (C2) and clicks global navigation links.
 * The report-an-issue page is opened read-only and never submitted (Constitution Principle X).
 */
import type { ReportIssuePageCapability } from '@capabilities/ui/report-issue-page';
import type { SearchPageCapability } from '@capabilities/ui/search-page';
import type { EvidenceRecorder } from '@core/evidence';
import { step, type HasEvidence } from '@core/step';
import type { TripSelection } from '@domain/trip';
⋮----
export type NavigableVisit =
  | { readonly kind: 'home' }
  | { readonly kind: 'search'; readonly trip: TripSelection; readonly promoCode?: string }
  | { readonly kind: 'report-issue' };
⋮----
export type NavigablePage = { readonly name: string; readonly visit: NavigableVisit };
⋮----
export class NavigationFlow implements HasEvidence
⋮----
constructor(
    searchPage: SearchPageCapability,
    reportIssuePage: ReportIssuePageCapability,
    evidence: EvidenceRecorder,
  )
⋮----
async open(page: NavigablePage): Promise<void>
⋮----
async clickBookLink(): Promise<void>
⋮----
async clickLogo(): Promise<void>
```

## File: src/flows/search-flow.ts
```typescript
/**
 * Search flow (specs/102-e2e-wiring T207, Command side — never asserts).
 *
 * Starts from the home page every time (FR-204, C3), selects both dropdown labels,
 * enters an optional promotional code and submits. Every action is a `@step`.
 */
import type { SearchPageCapability } from '@capabilities/ui/search-page';
import type { EvidenceRecorder } from '@core/evidence';
import { step, type HasEvidence } from '@core/step';
import type { TripSelection } from '@domain/trip';
⋮----
export class SearchFlow implements HasEvidence
⋮----
constructor(searchPage: SearchPageCapability, evidence: EvidenceRecorder)
⋮----
async forTrip(trip: TripSelection, options?: { readonly promoCode?: string }): Promise<void>
```

## File: src/platform/allure-known-defects.ts
```typescript
/**
 * Allure adapter for known defects (D13 report view, D14, D21 Engine).
 *
 * Playwright reports a known defect as an expected failure, and the stock Allure reporter
 * turns every expected outcome into "passed", so a logged bug would look green in Allure.
 * This reporter extends the stock one and changes one thing: when a test fails as expected
 * and names its bug, Allure receives it as a failure that says so:
 * - the status is failed (or broken on a timeout), with the real error;
 * - the error message starts with `[<bug ID>]`, which src/platform/allure-known-issues.ts
 *   matches to a known-issue resolution;
 * - the result carries the bug's severity, its issue link and the labels in DEFECT_LABEL.
 *
 * Playwright's own verdict is untouched: the run still passes on known defects (D13).
 * A known defect that passes is left to the stock reporter, which reports it as failed.
 */
import type { TestCase, TestResult } from '@playwright/test/reporter';
import { AllureReporter } from 'allure-playwright';
import { DEFECT_ANNOTATION, DEFECT_LABEL } from '@core/known-defect';
⋮----
/** Content type of allure-js-commons' runtime messages, the reporter's own channel for metadata. */
⋮----
type KnownDefect = {
  readonly bugId: string;
  readonly title: string;
  readonly severity: string | undefined;
  readonly url: string | undefined;
};
⋮----
function knownDefectOf(test: TestCase, result: TestResult): KnownDefect | undefined
⋮----
const described = (type: string) =>
⋮----
function allureMetadata(defect: KnownDefect): TestResult['attachments'][number]
⋮----
export default class KnownDefectAllureReporter extends AllureReporter
⋮----
override async onTestEnd(test: TestCase, result: TestResult): Promise<void>
⋮----
// Views, not copies: Playwright's own objects stay as they are for the other reporters.
```

## File: src/platform/allure-known-issues.ts
```typescript
/**
 * Builds Allure 3's failure categories and known-issue resolutions from the run's own results
 * (specs/102-e2e-wiring T212, D2, D13 report view, D21 Engine).
 *
 * The Allure adapter (src/platform/allure-known-defects.ts) labels each known defect's result
 * with its bug ID, title and issue link, and starts its error message with `[<bug ID>]`. From
 * those labels this module derives:
 * - the category "Known defects", grouped by severity and bug, ahead of "Unexpected failures";
 * - one known-issue resolution per bug, matched by that message prefix, with the bug's link.
 *
 * Plain Node loads this file through allurerc.mjs without tsconfig path aliases, so its import
 * into src/core/ uses a relative .ts path (enforced by check:arch).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFECT_LABEL } from '../core/known-defect.ts';
⋮----
type AllureResultRecord = {
  readonly labels?: readonly { readonly name?: string; readonly value?: string }[];
  readonly links?: readonly { readonly type?: string; readonly name?: string; readonly url?: string }[];
};
⋮----
type DefectRecord = {
  readonly title: string;
  readonly url: string | undefined;
};
⋮----
type AllureCategory = {
  readonly name: string;
  readonly matchers: {
    readonly statuses: readonly (typeof FAILURES)[number][];
    readonly labels?: Readonly<Record<string, RegExp>>;
  };
  readonly groupBy?: readonly ('severity' | { readonly label: string })[];
};
⋮----
type AllureResolutionRule =
  | {
      readonly messageRegexp: string;
      readonly comment: string;
      readonly resolution: 'issue';
      readonly issue: { readonly id: string; readonly type: string };
    }
  | {
      readonly messageRegexp: string;
      readonly comment: string;
      readonly resolution: 'accepted';
    };
⋮----
type AllureKnownIssues = {
  readonly categories: readonly AllureCategory[];
  readonly resolutions: {
    readonly links: Readonly<Record<string, { readonly urlTemplate: string }>>;
    readonly rules: readonly AllureResolutionRule[];
  };
};
⋮----
const escapeRegExp = (text: string): string =>
⋮----
/** Every known defect named in the results: bug ID -> { title, url }. */
function knownDefectsIn(resultsDir: string): ReadonlyMap<string, DefectRecord>
⋮----
const label = (name: string): string | undefined =>
⋮----
export function buildKnownIssues(resultsDir: string): AllureKnownIssues
⋮----
// Allure builds an issue link from a template with one %s. Each bug has its own page,
// so its template is that page with the bug ID as the fragment.
```

## File: src/platform/config.ts
```typescript
/**
 * The only module in src/ that reads process.env.
 *
 * TEST_SEED and TEST_TODAY are fixed ONCE per run: playwright.config.ts imports this module in the
 * main process, the `??=` defaults land in process.env there, and every worker inherits them.
 * So all workers draw the same samples and judge dates against the same month.
 * BASE_URL comes from mise.toml [env]; it is required, so a run outside mise fails at once.
 */
import { z } from 'zod';
⋮----
process.env['TEST_TODAY'] ??= new Date().toISOString().slice(0, 10); // UTC, like most servers
⋮----
export type RunSettings = typeof runSettings;
```

## File: src/platform/projects.ts
```typescript
/**
 * Browser lane and project composer (specs/102-e2e-wiring T211, D3, D4, D21 Engine).
 *
 * - bundled (default): bundled Chromium (and Firefox when running the quick lane);
 * - farm: real Chrome, real Edge and Playwright Firefox over WebSocket (`ws://farm:3000/`);
 * - browserstack: Null Object placeholder (Constitution Principle VIII: ready for, not built for).
 */
import { devices, type PlaywrightTestProject } from '@playwright/test';
import type { RunSettings } from './config.ts';
⋮----
export function buildProjects(settings: RunSettings): PlaywrightTestProject[]
```

## File: src/platform/reporters.ts
```typescript
/**
 * Reporter composer (specs/102-e2e-wiring T210, D2, D14, D21 Engine).
 *
 * Writes all generated outputs under reports/:
 * - allure-results (Allure 3 input, step-level JPEG attachments), written by the stock Allure
 *   reporter extended in allure-known-defects.ts, so known defects show as failed with their bug
 * - results.json (machine input for traceability and overview)
 * - blob-report (sharded Playwright HTML merge input)
 * - html-report (engineer detail report)
 */
import { fileURLToPath } from 'node:url';
import type { ReporterDescription } from '@playwright/test';
⋮----
export function buildReporters(): ReporterDescription[]
```

## File: src/queries/layout-query.ts
```typescript
/** Read-only query for header/navigation geometry (specs/102-e2e-wiring T208, CQS). */
import type { SiteHeaderCapability } from '@capabilities/ui/site-header';
import type { Box, Viewport } from '@domain/geometry';
⋮----
export type LayoutView = {
  readonly viewport: Viewport;
  readonly bookLink: Box | null;
  readonly logo: Box | null;
  readonly reportLink: Box | null;
};
⋮----
export class LayoutQuery
⋮----
constructor(header: SiteHeaderCapability)
⋮----
async read(): Promise<LayoutView>
```

## File: src/queries/location-query.ts
```typescript
/** Read-only query checking whether the current page is the MarsAir home page (T208, C3). */
import type { SearchPageCapability } from '@capabilities/ui/search-page';
⋮----
export class LocationQuery
⋮----
constructor(searchPage: SearchPageCapability)
⋮----
async isHome(): Promise<boolean>
```

## File: src/queries/search-form-query.ts
```typescript
/** Read-only query over the search form (specs/102-e2e-wiring T208, CQS). */
import type { SearchPageCapability } from '@capabilities/ui/search-page';
⋮----
export class SearchFormQuery
⋮----
constructor(searchPage: SearchPageCapability)
⋮----
async fieldNames(): Promise<string[]>
⋮----
async departureOptions(): Promise<string[]>
⋮----
async returnOptions(): Promise<string[]>
```

## File: src/queries/search-outcome-query.ts
```typescript
/** Read-only query over the search results area (specs/102-e2e-wiring T208, CQS). */
import type { ResultsPageCapability } from '@capabilities/ui/results-page';
import type { SearchOutcome } from '@domain/search-outcome';
⋮----
export class SearchOutcomeQuery
⋮----
constructor(resultsPage: ResultsPageCapability)
⋮----
async read(): Promise<SearchOutcome>
```

## File: tests/e2e/home-navigation.spec.ts
```typescript
/**
 * Story 3: link to the home page, judged against our interpretation
 * (specs/003-home-navigation/interpretation.md). Every check runs on every page in the
 * site page set (C2). The report page is opened, never submitted.
 */
import { test, expect } from '@fixtures/e2e';
import { isFullyInViewport, isInTopLeftQuarter, overlaps } from '@domain/geometry';
import { SITE_PAGES, VIEWPORTS } from '@data/site-pages';
```

## File: tests/e2e/promo-codes.spec.ts
```typescript
/**
 * Story 2: promotional codes, judged against OUR interpretation of the rule
 * (specs/002-promo-codes/interpretation.md).
 *
 * Each sub-scenario draws a seeded random sample from the pre-generated dataset:
 * - merges to main run the sample (`pick` per subset); nightly runs set PICK_ALL=1 for every code;
 * - the seed is fixed once per run (TEST_SEED) so every worker draws the same sample,
 *   and it is recorded as an annotation, never in the title, so Allure history tracks each code across runs;
 * - replay any run with TEST_SEED=<seed>.
 */
import { test, expect, runContext } from '@fixtures/e2e';
import { promoMessageIn } from '@domain/search-outcome';
import { pickCodes, promoSubsets } from '@data/promo-codes';
import { seededStream } from '@data/random';
import { PROMO_TRIP } from '@data/trips';
```

## File: tests/e2e/return-dates.spec.ts
```typescript
/**
 * Story 4: invalid return dates, judged against our schedule interpretation
 * (specs/004-return-dates/interpretation.md). Pairs come from the 36-pair matrix,
 * grouped by months between departure and return; each run samples every group.
 */
import { test, expect, runContext } from '@fixtures/e2e';
import type { TripClass } from '@domain/schedule';
import { promoMessageIn, seatVerdictOf } from '@domain/search-outcome';
import { pickFrom, seededStream } from '@data/random';
import { impossibleTrips, tripsIn } from '@data/trips';
⋮----
type Group = { readonly group: TripClass; readonly caseId: string; readonly tags: readonly string[]; readonly title: string };
⋮----
// Also traces TC-US1-04: a searchable trip shows exactly one of the two seat messages.
```

## File: tests/e2e/search-flow.spec.ts
```typescript
/**
 * Story 1: basic search flow, judged against our schedule interpretation
 * (specs/001-search-flow/interpretation.md).
 *
 * TC-US1-04 (a valid trip shows exactly one seat message) is traced by the valid-length
 * tests in return-dates.spec.ts, which carry its tag.
 */
import { test, expect, runContext } from '@fixtures/e2e';
import { expectedOptions } from '@domain/schedule';
import { seatVerdictOf, seatsMessageIsExact, showsSeatsMessage } from '@domain/search-outcome';
import { pickFrom, seededStream } from '@data/random';
import { HOME_PAGE } from '@data/site-pages';
import { PROMO_TRIP, incompleteTrips, pastDepartureTrips, searchableTrips } from '@data/trips';
⋮----
// Kept for the report job, which compares the verdict for this pair across browsers.
⋮----
/**
 * D25: the seats message is legally binding text. The trip with seats always runs, without and with a
 * valid code (B8: the promotional message must not split the sentence); sampled trips of valid length,
 * future or past departure, catch a reworded message wherever seats appear.
 */
```

## File: tools/agent-context.ts
```typescript
/**
 * Session-start context summary for coding agents (specs/101-toolchain T122, D5, D6, D21 Engine).
 *
 * Prints in one command (`mise run agent:context`):
 * - reading order & entry points;
 * - harness sync & Tree-sitter repo-map freshness;
 * - task completion across specs/1xx-*\/*\/tasks.md;
 * - last run's results from reports/results.json (if present), by Playwright's verdict per test:
 *   a known defect that fails as registered is counted apart, not as a failure.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
⋮----
type SuiteNode = {
  readonly specs?: ReadonlyArray<{
    readonly title?: string;
    readonly tags?: readonly string[];
    readonly tests?: ReadonlyArray<{
      /** Playwright's verdict: 'expected', 'unexpected', 'flaky' or 'skipped'. */
      readonly status?: string;
      /** 'failed' when the test is registered as a known defect (testInfo.fail). */
      readonly expectedStatus?: string;
    }>;
  }>;
  readonly suites?: readonly SuiteNode[];
};
⋮----
/** Playwright's verdict: 'expected', 'unexpected', 'flaky' or 'skipped'. */
⋮----
/** 'failed' when the test is registered as a known defect (testInfo.fail). */
⋮----
function checkHarnessFreshness(): string
⋮----
function summarizeSpecTasks(): string[]
⋮----
function summarizeLastRun(): string[]
⋮----
const walk = (node: SuiteNode): void =>
⋮----
// A registered known defect that passes is also 'unexpected': its registry entry should go.
⋮----
/** Counts the numbered entries of the handoff's bug-candidate list (the section titled "Bug Candidates"). */
function countBugCandidates(path: string): number | null
```

## File: tools/agent-sync.ts
```typescript
/**
 * Renders per-agent MCP and settings files from the single source in .agents/mcp.json
 * (specs/101-toolchain T121, D6).
 *
 * Engine tool (D21):
 *   node tools/agent-sync.ts          # write .mcp.json, .vscode/mcp.json, .claude/settings.json
 *   node tools/agent-sync.ts --check  # exit 1 if any rendered file is missing or out of sync
 *   node tools/agent-sync.ts --check-harness  # also compare .agents/repo-map.md with repomix.config.json's output
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
⋮----
type McpServerSpec = {
  readonly command: string;
  readonly args: readonly string[];
  readonly env?: Readonly<Record<string, string>>;
};
⋮----
type AgentHarnessSource = {
  readonly servers: Readonly<Record<string, McpServerSpec>>;
  readonly protectedPaths: readonly string[];
};
⋮----
// Same settings as agent:map: both read repomix.config.json, only the destination differs.
```

## File: tools/check-assertions.ts
```typescript
/**
 * Assertion integrity gate (Constitution Principle I, D7, specs/101-toolchain T113).
 *
 * Engine tool (D21): changing or removing an existing `expect(...)` line in a tracked spec
 * requires changing at least one governing baseline case file under `specs/*\/cases/` in the
 * same change set.
 *
 * Usage:
 *   node tools/check-assertions.ts            # checks working tree + index against HEAD (or HEAD~1..HEAD if clean)
 *   node tools/check-assertions.ts <git-base> # checks <git-base>...HEAD (used by CI on push to main)
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
⋮----
function git(args: readonly string[]): string | null
⋮----
function resolveDiffArgs(): readonly string[]
⋮----
function caseIdsInSpec(specPath: string, lineNumber: number): string[]
```

## File: tools/container.ts
```typescript
/**
 * Docker virtual network, sanity/health check, image build, farm lifecycle and scoped nuke
 * (specs/101-toolchain T114-T117, T132, D22).
 *
 * Engine tool (D21): reads CONTAINER_PREFIX from mise.toml [env] and PW_VERSION from
 * package-lock.json, and never touches Docker resources outside that prefix.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
⋮----
type RunResult = { readonly ok: true; readonly stdout: string } | { readonly ok: false; readonly stderr: string };
⋮----
type LockManifest = {
  readonly packages?: Readonly<Record<string, { readonly version?: string }>>;
};
⋮----
function docker(args: readonly string[]): RunResult
⋮----
function dockerStream(args: readonly string[], env: NodeJS.ProcessEnv = process.env): number
⋮----
function lines(text: string): string[]
⋮----
function readLockedPlaywrightVersion(): string
⋮----
function composeEnv(prefix: string): NodeJS.ProcessEnv
⋮----
function requirePrefix(): string
⋮----
type NetworkInspect = {
  readonly Name?: string;
  readonly Driver?: string;
  readonly Internal?: boolean;
  readonly Labels?: Readonly<Record<string, string>>;
  readonly Containers?: Readonly<Record<string, { readonly Name?: string }>>;
};
⋮----
type ContainerInspect = {
  readonly Name?: string;
  readonly State?: { readonly Running?: boolean; readonly Health?: { readonly Status?: string } };
  readonly HostConfig?: { readonly PortBindings?: Readonly<Record<string, readonly unknown[] | null>> };
  readonly NetworkSettings?: {
    readonly Ports?: Readonly<Record<string, readonly unknown[] | null>>;
    readonly Networks?: Readonly<Record<string, unknown>>;
  };
};
⋮----
function checkNetwork(prefix: string): void
⋮----
function upNetwork(prefix: string): void
⋮----
function buildImages(prefix: string, targets: readonly string[]): void
⋮----
function farmUp(prefix: string): void
⋮----
function farmDown(prefix: string): void
⋮----
function farmVersions(prefix: string): void
⋮----
function runInRunner(prefix: string, cmdArgs: readonly string[]): number
⋮----
// The image holds src/, tests/ and specs/: rebuild first so a run never tests older code than
// the working tree (D4). Docker's layer cache keeps an unchanged build to seconds.
⋮----
/** Allure 3 history (allurerc.mjs `historyPath`): the one file under reports/ a blank-state run keeps. */
⋮----
function runDemo(prefix: string, extraArgs: readonly string[]): void
⋮----
function runCleanDemo(prefix: string, extraArgs: readonly string[]): void
⋮----
function nukePrefix(prefix: string): void
⋮----
// 1. Containers strictly matching ^/<prefix>- or carrying our suite label.
⋮----
// 2. Virtual networks strictly matching <prefix>-net or carrying our suite label.
⋮----
// 3. Volumes strictly matching <prefix>-* / <prefix>_* or carrying our suite label.
⋮----
// 4. Local images strictly tagged <prefix>-* (leaves mcr.microsoft.com/playwright cache untouched).
```

## File: tools/doctor.ts
```typescript
/**
 * Toolchain parity check (specs/101-toolchain, FR-006). Exits 1 on any drift.
 * Tools may read process.env; inside src/ only src/platform/config.ts may.
 */
import { existsSync, readFileSync } from 'node:fs';
⋮----
type LockManifest = {
  readonly packages?: Readonly<Record<string, { readonly version?: string }>>;
  readonly version?: string;
};
⋮----
const readJson = (path: string): LockManifest =>
⋮----
// Node: the running major must match mise.toml (on laptops mise provides it; in images the image does).
⋮----
// Playwright: the lockfile is the source of truth; installed and image versions must equal it.
⋮----
const image = process.env['PW_VERSION']; // set inside the images by the Containerfile
```

## File: tools/generate-promo-codes.ts
```typescript
/**
 * Generates src/data/promo-codes.dataset.json from OUR interpretation of Story 2
 * (specs/002-promo-codes/interpretation.md).
 *
 * - Deterministic: a fixed seed, so the same generator always writes the same file.
 * - Single defect: every invalid code breaks exactly one rule, so a failing test points at one rule.
 *   Its three digits also add up to 9 or less, so the check digit never wraps: whether the
 *   application handles wraparound (TC-US2-03) can never decide an invalid code's result.
 * - Self-check: each code is built by intent here and re-judged by the domain oracle;
 *   any disagreement (or a duplicate input) aborts generation. Two independent
 *   formulations of the rule must agree before a single test runs.
 *
 * Run: mise run data:promo   (node tools/generate-promo-codes.ts)
 */
import { writeFileSync } from 'node:fs';
import { checkDigit, evaluatePromo, expectedPromoMessage, type RejectReason } from '../src/domain/promo-code.ts';
import { mulberry32 } from '../src/data/random.ts';
⋮----
// ---------- building blocks ----------
⋮----
const int = (min: number, max: number): number =>
const letters = (n: number): string =>
const digit = (): number =>
⋮----
type Parts = { a: string; d: number; b: string; r1: number; r2: number; c: number };
const join = (p: Parts): string =>
⋮----
/** A code that is valid by R1-R4 for discount digit d, its digit sum kept within [minDigitSum, maxDigitSum]. */
const validParts = (d: number, minDigitSum = 0, maxDigitSum = 27): Parts =>
/** Highest digit sum whose check digit needs no wraparound. */
⋮----
/** Valid parts for building an invalid code: the digit sum never wraps (single defect). */
const baseParts = (d: number): Parts =>
/** A valid code to break in exactly one place: discount 1-8 (9 alone forces 9-0-0), digit sum never wraps. */
const baseCode = (): string =>
const replaceAt = (text: string, index: number, char: string): string =>
const times = <T>(n: number, make: (i: number) => T): T[] =>
⋮----
// ---------- subsets: one per sub-scenario ----------
type Intent = { verdict: 'applied' } | { verdict: 'rejected'; reason: RejectReason } | { verdict: 'absent' };
type Draft = { input: string; note?: string };
type SubsetSpec = { name: string; caseId: string; pick: 'all' | number; tags: string[]; intent: Intent; codes: Draft[] };
⋮----
const rejected = (reason: RejectReason): Intent =>
⋮----
// ---------- self-check, then write ----------
```

## File: tools/publish-report.ts
```typescript
/**
 * Quick export of the local Allure 3 report to the gh-pages branch (specs/101-toolchain T126, D26).
 * Partial T126: history is not restored from gh-pages before generation yet (with T119, TODO.md).
 *
 * Engine tool (D21): publishes reports/allure-report and reports/history.jsonl exactly as they are,
 * never regenerating them (allure generate would append the run to history.jsonl again). Each publish
 * replaces gh-pages with one orphan commit, so the branch holds only the latest run's evidence while
 * trends travel in history.jsonl. The site is built in a throwaway repository under the OS temp
 * directory: the working tree, the index and the local .git are never touched.
 *
 *   node tools/publish-report.ts            # build and push (mise run report:publish)
 *   node tools/publish-report.ts --dry-run  # build and commit, print the summary, push nothing
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
⋮----
const MAX_FILE_BYTES = 100 * 1024 * 1024; // GitHub rejects any file over 100 MiB
const MAX_SITE_BYTES = 1024 * 1024 * 1024; // GitHub Pages' published-site limit
⋮----
function git(args: readonly string[], cwd?: string, env?: NodeJS.ProcessEnv): string
⋮----
function gitOptional(args: readonly string[], cwd?: string): string | undefined
⋮----
function fail(message: string): never
⋮----
function mib(bytes: number): string
⋮----
function walk(dir: string): { readonly path: string; readonly bytes: number }[]
⋮----
/** One history entry per line; an entry is identified by its uuid, or by the whole line if it has none. */
function historyKeys(text: string): Set<string>
⋮----
function checkInputs(): void
⋮----
/** Warns, never stops, when the published history holds runs the local one lacks (D26, TODO.md). */
function reportDroppedHistory(work: string, url: string, publishedSha: string): void
⋮----
function main(): void
⋮----
// The lease fails the push if gh-pages moved since ls-remote, so two publishes never overwrite each other.
```

## File: playwright.config.ts
```typescript
/**
 * Playwright configuration (specs/102-e2e-wiring T210-T211, D14, D16).
 * Importing src/platform/config.ts first fixes TEST_SEED and TEST_TODAY once in the main process.
 */
import { defineConfig } from '@playwright/test';
import { runSettings } from './src/platform/config.ts';
import { buildProjects } from './src/platform/projects.ts';
import { buildReporters } from './src/platform/reporters.ts';
⋮----
retries: runSettings.isCi ? 1 : 0, // D16: CI retries once, local runs never
⋮----
// D14: evidence comes only from the @step screenshots; Playwright's own capture stays off.
```
