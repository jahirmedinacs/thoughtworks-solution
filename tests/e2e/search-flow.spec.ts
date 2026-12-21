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

const rand = seededStream(runContext.seed, 'search-flow');
const today = { type: 'today', description: runContext.todayIso };
const seed = { type: 'seed', description: String(runContext.seed) };

test.describe('US1 · search form', { tag: '@US1' }, () => {
  test('has departure, return and promotional code fields', { tag: '@TC-US1-01' }, async ({ navigation, form }) => {
    await navigation.open(HOME_PAGE);
    expect(await form.fieldNames()).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/depart/i),
        expect.stringMatching(/return/i),
        expect.stringMatching(/promo/i),
      ]),
    );
  });

  test('departure options match the schedule for today', { tag: '@TC-US1-02', annotation: today }, async ({ navigation, form }) => {
    await navigation.open(HOME_PAGE);
    expect(await form.departureOptions()).toEqual(expectedOptions(runContext.today));
  });

  test('return options match the schedule for today', { tag: '@TC-US1-03', annotation: today }, async ({ navigation, form }) => {
    await navigation.open(HOME_PAGE);
    expect(await form.returnOptions()).toEqual(expectedOptions(runContext.today));
  });
});

test.describe('US1 · same trip, same answer', { tag: ['@US1', '@TC-US1-05', '@assumption-B5'] }, () => {
  for (const trip of pickFrom(searchableTrips(runContext.today), 2, rand, runContext.pickAll)) {
    test(`${trip.departing} → ${trip.returning}`, { annotation: [today, seed] }, async ({ search, outcome }, testInfo) => {
      const verdicts: string[] = [];
      for (let attempt = 0; attempt < 3; attempt++) {
        await search.forTrip(trip);
        verdicts.push(seatVerdictOf((await outcome.read()).text));
      }
      // Kept for the report job, which compares the verdict for this pair across browsers.
      await testInfo.attach('seat-verdict', { body: JSON.stringify({ trip, verdicts }), contentType: 'application/json' });
      expect(new Set(verdicts).size).toBe(1);
      expect(['available', 'sold-out']).toContain(verdicts[0]);
    });
  }
});

const pastTrips = pastDepartureTrips(runContext.today);

test.describe('US1 · past departures are never available', { tag: ['@US1', '@TC-US1-06', '@assumption-B4'] }, () => {
  if (pastTrips.length === 0) {
    test.skip('no offered departure is in the past this month', async () => {});
  }
  for (const trip of pickFrom(pastTrips, 2, rand, runContext.pickAll)) {
    test(`${trip.departing} → ${trip.returning}`, { annotation: [today, seed] }, async ({ search, outcome }) => {
      await search.forTrip(trip);
      expect(showsSeatsMessage((await outcome.read()).text)).toBe(false);
    });
  }
});

test.describe('US1 · an incomplete search never reports seats', { tag: ['@US1', '@TC-US1-07', '@assumption-B6'] }, () => {
  for (const trip of pickFrom(incompleteTrips, 2, rand, runContext.pickAll)) {
    test(`${trip.departing} → ${trip.returning}`, { annotation: seed }, async ({ search, outcome }) => {
      await search.forTrip(trip);
      expect(showsSeatsMessage((await outcome.read()).text)).toBe(false);
    });
  }
});

/**
 * D25: the seats message is legally binding text. The trip with seats always runs, without and with a
 * valid code (B8: the promotional message must not split the sentence); sampled trips of valid length,
 * future or past departure, catch a reworded message wherever seats appear.
 */
test.describe('US1 · seats message is word for word', { tag: ['@US1', '@TC-US1-08', '@assumption-B8'] }, () => {
  test('the trip with seats', { annotation: [today] }, async ({ search, outcome }) => {
    await search.forTrip(PROMO_TRIP);
    expect(seatsMessageIsExact((await outcome.read()).text)).toBe(true);
  });

  test('the trip with seats and a valid promotional code', { annotation: [today] }, async ({ search, outcome }) => {
    await search.forTrip(PROMO_TRIP, { promoCode: 'AF3-FJK-418' });
    expect(seatsMessageIsExact((await outcome.read()).text)).toBe(true);
  });

  const validLength = [...searchableTrips(runContext.today), ...pastTrips];
  for (const trip of pickFrom(validLength, 2, rand, runContext.pickAll)) {
    test(`${trip.departing} → ${trip.returning}`, { annotation: [today, seed] }, async ({ search, outcome }) => {
      await search.forTrip(trip);
      expect(seatsMessageIsExact((await outcome.read()).text)).toBe(true);
    });
  }
});
