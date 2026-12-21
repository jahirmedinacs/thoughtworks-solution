# Directory Structure
```
src/
  data/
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
  platform/
    config.ts
tests/
  e2e/
    home-navigation.spec.ts
    promo-codes.spec.ts
    return-dates.spec.ts
    search-flow.spec.ts
tools/
  check-assertions.ts
  container.ts
  doctor.ts
  generate-promo-codes.ts
playwright.config.ts
```

# Files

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
import { ALWAYS_IMPOSSIBLE_TRIP, ALWAYS_SEARCHABLE_TRIP } from './trips.ts';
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
 * TODO(explore): confirm this pair shows seats on the live app; pick another searchable pair if not.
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
 * Engine composition root (D21): what every target app's suite shares, and nothing app-specific.
 *
 * A target app's fixtures file extends `test` and `runContext` from here and never creates `test`
 * from @playwright/test itself, so the engine's fixtures always apply. Arriving with their tasks:
 * the `evidence` fixture (102 T209) and the `knownDefects` option with its automatic fixture (102 T212).
 */
import { test, expect } from '@playwright/test';
import { runSettings } from '@platform/config';
⋮----
/** Per-run values any spec may need at collection time, before a fixture exists. */
export type RunContext = typeof runSettings;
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
 * MarsAir composition root (walking skeleton): extends the engine's `test` and `runContext` from base.ts.
 *
 * Until 102 T209 wires real flows and queries here, every fixture fails loudly with the name of what is
 * missing, so a spec can never pass by accident.
 */
import { todayFrom, type Today } from '@domain/schedule';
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
⋮----
const notWiredYet = (fixture: keyof E2EFixtures) =>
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
import { seatVerdictOf } from '@domain/search-outcome';
import { pickFrom, seededStream } from '@data/random';
import { HOME_PAGE } from '@data/site-pages';
import { incompleteTrips, pastDepartureTrips, searchableTrips } from '@data/trips';
⋮----
// Kept for the report job, which compares the verdict for this pair across browsers.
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
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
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
function runInRunner(prefix: string, cmdArgs: readonly string[]): void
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
/** A code that is valid by R1-R4 for discount digit d; optionally forces the digit sum to wrap past 10. */
const validParts = (d: number, minDigitSum = 0): Parts =>
const validCode = (minDigitSum = 0): string =>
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

## File: playwright.config.ts
```typescript
/**
 * Walking-skeleton config. specs/102-e2e-wiring replaces the single project with the lane composer
 * (T211) and the fixed reporter with the reporter composer (T210), both in src/platform.
 */
import { defineConfig, devices } from '@playwright/test';
import { runSettings } from './src/platform/config.ts'; // fixes TEST_SEED and TEST_TODAY once, before any worker starts
⋮----
retries: runSettings.isCi ? 1 : 0, // D16: CI retries once, local runs never
⋮----
// D14: evidence comes only from the @step screenshots; Playwright's own capture stays off.
```
