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

const rand = seededStream(runContext.seed, 'promo-codes');

for (const subset of promoSubsets) {
  const codes = pickCodes(subset, rand, runContext.pickAll);

  test.describe(`US2 · ${subset.name}`, { tag: ['@US2', `@${subset.caseId}`, ...subset.tags] }, () => {
    for (const code of codes) {
      test(`promo ${JSON.stringify(code.input)}`, {
        annotation: [
          { type: 'seed', description: String(runContext.seed) },
          { type: 'verdict', description: code.reason ? `${code.verdict} (${code.reason})` : code.verdict },
          ...(code.note ? [{ type: 'note', description: code.note }] : []),
        ],
      }, async ({ search, outcome }) => {
        await search.forTrip(PROMO_TRIP, { promoCode: code.input });
        expect(promoMessageIn((await outcome.read()).text)).toBe(code.expectedMessage);
      });
    }
  });
}
