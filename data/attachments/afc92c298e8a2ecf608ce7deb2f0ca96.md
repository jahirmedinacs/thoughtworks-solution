# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/promo-codes.spec.ts >> US2 · valid with check digit wrap >> promo "AK5-BRE-421"
- Location: tests/e2e/promo-codes.spec.ts:24:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: "Promotional code AK5-BRE-421 used: 50% discount!"
Received: "Sorry, code AK5-BRE-421 is not valid"
```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - heading [level=1] [ref=f1e2]:
    - link "MarsAir" [ref=f1e3] [cursor=pointer]:
      - /url: ""
  - generic [ref=f1e5]:
    - heading "Search Results" [level=2] [ref=f1e6]
    - paragraph [ref=f1e7]: Seats available!
    - paragraph [ref=f1e8]: Sorry, code AK5-BRE-421 is not valid
    - paragraph [ref=f1e9]: Call now on 0800 MARSAIR to book!
    - paragraph [ref=f1e10]:
      - link "Back" [ref=f1e11] [cursor=pointer]:
        - /url: javascript:window.history.go(-1)
  - list [ref=f1e13]:
    - listitem [ref=f1e14]:
      - link "Report an issue" [ref=f1e15] [cursor=pointer]:
        - /url: /JahirMedina/report
    - listitem [ref=f1e16]:
      - link "Problem definition" [ref=f1e17] [cursor=pointer]:
        - /url: /mission.html
    - listitem [ref=f1e18]:
      - link "Privacy Policy" [ref=f1e19] [cursor=pointer]:
        - /url: https://www.thoughtworks.com/privacy-policy
```

# Test source

```ts
  1  | /**
  2  |  * Story 2: promotional codes, judged against OUR interpretation of the rule
  3  |  * (specs/002-promo-codes/interpretation.md).
  4  |  *
  5  |  * Each sub-scenario draws a seeded random sample from the pre-generated dataset:
  6  |  * - merges to main run the sample (`pick` per subset); nightly runs set PICK_ALL=1 for every code;
  7  |  * - the seed is fixed once per run (TEST_SEED) so every worker draws the same sample,
  8  |  *   and it is recorded as an annotation, never in the title, so Allure history tracks each code across runs;
  9  |  * - replay any run with TEST_SEED=<seed>.
  10 |  */
  11 | import { test, expect, runContext } from '@fixtures/e2e';
  12 | import { promoMessageIn } from '@domain/search-outcome';
  13 | import { pickCodes, promoSubsets } from '@data/promo-codes';
  14 | import { seededStream } from '@data/random';
  15 | import { PROMO_TRIP } from '@data/trips';
  16 | 
  17 | const rand = seededStream(runContext.seed, 'promo-codes');
  18 | 
  19 | for (const subset of promoSubsets) {
  20 |   const codes = pickCodes(subset, rand, runContext.pickAll);
  21 | 
  22 |   test.describe(`US2 · ${subset.name}`, { tag: ['@US2', `@${subset.caseId}`, ...subset.tags] }, () => {
  23 |     for (const code of codes) {
  24 |       test(`promo ${JSON.stringify(code.input)}`, {
  25 |         annotation: [
  26 |           { type: 'seed', description: String(runContext.seed) },
  27 |           { type: 'verdict', description: code.reason ? `${code.verdict} (${code.reason})` : code.verdict },
  28 |           ...(code.note ? [{ type: 'note', description: code.note }] : []),
  29 |         ],
  30 |       }, async ({ search, outcome }) => {
  31 |         await search.forTrip(PROMO_TRIP, { promoCode: code.input });
> 32 |         expect(promoMessageIn((await outcome.read()).text)).toBe(code.expectedMessage);
     |                                                             ^ Error: expect(received).toBe(expected) // Object.is equality
  33 |       });
  34 |     }
  35 |   });
  36 | }
  37 | 
```