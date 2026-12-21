# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/return-dates.spec.ts >> US4 · an impossible schedule shows its message alone >> July (two years from now) → July (two years from now) with a valid promotional code
- Location: tests/e2e/return-dates.spec.ts:56:5

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "impossible-schedule"
Received: "sold-out"
```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - heading [level=1] [ref=f1e2]:
    - link "MarsAir" [ref=f1e3] [cursor=pointer]:
      - /url: ""
  - generic [ref=f1e5]:
    - heading "Search Results" [level=2] [ref=f1e6]
    - paragraph [ref=f1e7]: Sorry, there are no more seats available.
    - paragraph [ref=f1e8]:
      - link "Back" [ref=f1e9] [cursor=pointer]:
        - /url: javascript:window.history.go(-1)
  - list [ref=f1e11]:
    - listitem [ref=f1e12]:
      - link "Report an issue" [ref=f1e13] [cursor=pointer]:
        - /url: /JahirMedina/report
    - listitem [ref=f1e14]:
      - link "Problem definition" [ref=f1e15] [cursor=pointer]:
        - /url: /mission.html
    - listitem [ref=f1e16]:
      - link "Privacy Policy" [ref=f1e17] [cursor=pointer]:
        - /url: https://www.thoughtworks.com/privacy-policy
```

# Test source

```ts
  1  | /**
  2  |  * Story 4: invalid return dates, judged against our schedule interpretation
  3  |  * (specs/004-return-dates/interpretation.md). Pairs come from the 36-pair matrix,
  4  |  * grouped by months between departure and return; each run samples every group.
  5  |  */
  6  | import { test, expect, runContext } from '@fixtures/e2e';
  7  | import type { TripClass } from '@domain/schedule';
  8  | import { promoMessageIn, seatVerdictOf } from '@domain/search-outcome';
  9  | import { pickFrom, seededStream } from '@data/random';
  10 | import { impossibleTrips, tripsIn } from '@data/trips';
  11 | 
  12 | const rand = seededStream(runContext.seed, 'return-dates');
  13 | const annotation = [
  14 |   { type: 'today', description: runContext.todayIso },
  15 |   { type: 'seed', description: String(runContext.seed) },
  16 | ];
  17 | 
  18 | type Group = { readonly group: TripClass; readonly caseId: string; readonly tags: readonly string[]; readonly title: string };
  19 | 
  20 | const rejectedGroups: readonly Group[] = [
  21 |   { group: 'short', caseId: 'TC-US4-01', tags: [], title: 'a return 5 or 7 months after departure is rejected' },
  22 |   { group: 'before', caseId: 'TC-US4-03', tags: ['@assumption-B3'], title: 'a return before departure is rejected' },
  23 |   { group: 'same', caseId: 'TC-US4-04', tags: ['@assumption-B3'], title: 'a return in the departure month is rejected' },
  24 | ];
  25 | 
  26 | const acceptedGroups: readonly Group[] = [
  27 |   { group: 'boundary', caseId: 'TC-US4-02', tags: ['@assumption-B2'], title: 'a return exactly 12 months later is accepted' },
  28 |   { group: 'long', caseId: 'TC-US4-05', tags: [], title: 'a return more than 12 months later is accepted' },
  29 | ];
  30 | 
  31 | for (const g of rejectedGroups) {
  32 |   test.describe(`US4 · ${g.title}`, { tag: ['@US4', `@${g.caseId}`, ...g.tags] }, () => {
  33 |     for (const trip of pickFrom(tripsIn(g.group, runContext.today), 2, rand, runContext.pickAll)) {
  34 |       test(`${trip.departing} → ${trip.returning}`, { annotation }, async ({ search, outcome }) => {
  35 |         await search.forTrip(trip);
  36 |         expect(seatVerdictOf((await outcome.read()).text)).toBe('impossible-schedule');
  37 |       });
  38 |     }
  39 |   });
  40 | }
  41 | 
  42 | for (const g of acceptedGroups) {
  43 |   // Also traces TC-US1-04: a searchable trip shows exactly one of the two seat messages.
  44 |   test.describe(`US4 · ${g.title}`, { tag: ['@US4', `@${g.caseId}`, '@TC-US1-04', ...g.tags] }, () => {
  45 |     for (const trip of pickFrom(tripsIn(g.group, runContext.today), 2, rand, runContext.pickAll)) {
  46 |       test(`${trip.departing} → ${trip.returning}`, { annotation }, async ({ search, outcome }) => {
  47 |         await search.forTrip(trip);
  48 |         expect(['available', 'sold-out']).toContain(seatVerdictOf((await outcome.read()).text));
  49 |       });
  50 |     }
  51 |   });
  52 | }
  53 | 
  54 | test.describe('US4 · an impossible schedule shows its message alone', { tag: ['@US4', '@TC-US4-06', '@assumption-B7'] }, () => {
  55 |   for (const trip of pickFrom(impossibleTrips(runContext.today), 2, rand, runContext.pickAll)) {
  56 |     test(`${trip.departing} → ${trip.returning} with a valid promotional code`, { annotation }, async ({ search, outcome }) => {
  57 |       await search.forTrip(trip, { promoCode: 'AF3-FJK-418' });
  58 |       const { text } = await outcome.read();
> 59 |       expect(seatVerdictOf(text)).toBe('impossible-schedule');
     |                                   ^ Error: expect(received).toBe(expected) // Object.is equality
  60 |       expect(promoMessageIn(text)).toBeNull();
  61 |     });
  62 |   }
  63 | });
  64 | 
```