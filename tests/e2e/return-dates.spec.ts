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

const rand = seededStream(runContext.seed, 'return-dates');
const annotation = [
  { type: 'today', description: runContext.todayIso },
  { type: 'seed', description: String(runContext.seed) },
];

type Group = { readonly group: TripClass; readonly caseId: string; readonly tags: readonly string[]; readonly title: string };

const rejectedGroups: readonly Group[] = [
  { group: 'short', caseId: 'TC-US4-01', tags: [], title: 'a return 5 or 7 months after departure is rejected' },
  { group: 'before', caseId: 'TC-US4-03', tags: ['@assumption-B3'], title: 'a return before departure is rejected' },
  { group: 'same', caseId: 'TC-US4-04', tags: ['@assumption-B3'], title: 'a return in the departure month is rejected' },
];

const acceptedGroups: readonly Group[] = [
  { group: 'boundary', caseId: 'TC-US4-02', tags: ['@assumption-B2'], title: 'a return exactly 12 months later is accepted' },
  { group: 'long', caseId: 'TC-US4-05', tags: [], title: 'a return more than 12 months later is accepted' },
];

for (const g of rejectedGroups) {
  test.describe(`US4 · ${g.title}`, { tag: ['@US4', `@${g.caseId}`, ...g.tags] }, () => {
    for (const trip of pickFrom(tripsIn(g.group, runContext.today), 2, rand, runContext.pickAll)) {
      test(`${trip.departing} → ${trip.returning}`, { annotation }, async ({ search, outcome }) => {
        await search.forTrip(trip);
        expect(seatVerdictOf((await outcome.read()).text)).toBe('impossible-schedule');
      });
    }
  });
}

for (const g of acceptedGroups) {
  // Also traces TC-US1-04: a searchable trip shows exactly one of the two seat messages.
  test.describe(`US4 · ${g.title}`, { tag: ['@US4', `@${g.caseId}`, '@TC-US1-04', ...g.tags] }, () => {
    for (const trip of pickFrom(tripsIn(g.group, runContext.today), 2, rand, runContext.pickAll)) {
      test(`${trip.departing} → ${trip.returning}`, { annotation }, async ({ search, outcome }) => {
        await search.forTrip(trip);
        expect(['available', 'sold-out']).toContain(seatVerdictOf((await outcome.read()).text));
      });
    }
  });
}

test.describe('US4 · an impossible schedule shows its message alone', { tag: ['@US4', '@TC-US4-06', '@assumption-B7'] }, () => {
  for (const trip of pickFrom(impossibleTrips(runContext.today), 2, rand, runContext.pickAll)) {
    test(`${trip.departing} → ${trip.returning} with a valid promotional code`, { annotation }, async ({ search, outcome }) => {
      await search.forTrip(trip, { promoCode: 'AF3-FJK-418' });
      const { text } = await outcome.read();
      expect(seatVerdictOf(text)).toBe('impossible-schedule');
      expect(promoMessageIn(text)).toBeNull();
    });
  }
});
