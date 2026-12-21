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

/** The labels the live dropdowns offer (read from the home page on 2026-12-20), placeholder excluded. */
export const OFFERED_LABELS = [
  'July',
  'December',
  'July (next year)',
  'December (next year)',
  'July (two years from now)',
  'December (two years from now)',
] as const;

export type TripPair = TripSelection & { readonly group: TripClass };

const flight = (label: string, today: Today): FlightMonth => {
  const resolved = resolveLabel(label, today);
  if (resolved === null) throw new Error(`Unknown dropdown label: ${label}`);
  return resolved;
};

/** All 36 departure and return pairs, each classified by the schedule oracle (B2, B3). */
export const allTripPairs = (today: Today): TripPair[] =>
  OFFERED_LABELS.flatMap((departing) =>
    OFFERED_LABELS.map((returning) => ({
      departing,
      returning,
      group: classifyTrip(flight(departing, today), flight(returning, today)),
    })),
  );

const departsInPast = (pair: TripPair, today: Today): boolean => isPast(flight(pair.departing, today), today);
const longEnough = (pair: TripPair): boolean => pair.group === 'boundary' || pair.group === 'long';

/** Pairs of one class. Valid-length classes leave out past departures, which TC-US1-06 covers on their own. */
export const tripsIn = (group: TripClass, today: Today): TripPair[] =>
  allTripPairs(today).filter((pair) => pair.group === group && !(longEnough(pair) && departsInPast(pair, today)));

/** Valid length, future departure: the page must show one of the two seat messages (B5). */
export const searchableTrips = (today: Today): TripPair[] =>
  allTripPairs(today).filter((pair) => longEnough(pair) && !departsInPast(pair, today));

/** Valid length but the departure month has passed: never reported as available (B4). */
export const pastDepartureTrips = (today: Today): TripPair[] =>
  allTripPairs(today).filter((pair) => longEnough(pair) && departsInPast(pair, today));

/** Impossible schedules regardless of today: return before, in the same month as, or under 12 months after departure. */
export const impossibleTrips = (today: Today): TripPair[] =>
  allTripPairs(today).filter((pair) => !longEnough(pair));

/** The 13 searches with a placeholder left on one or both sides (B6). */
export const incompleteTrips: readonly TripSelection[] = [
  ...OFFERED_LABELS.map((returning) => ({ departing: PLACEHOLDER, returning })),
  ...OFFERED_LABELS.map((departing) => ({ departing, returning: PLACEHOLDER })),
  { departing: PLACEHOLDER, returning: PLACEHOLDER },
];

/**
 * Fixed pairs whose meaning never depends on today:
 * "July (next year)" is always in the future, and +12 / +5 months never change class.
 */
export const ALWAYS_SEARCHABLE_TRIP: TripSelection = { departing: 'July (next year)', returning: 'July (two years from now)' };
export const ALWAYS_IMPOSSIBLE_TRIP: TripSelection = { departing: 'July (next year)', returning: 'December (next year)' };

/**
 * The trip every promo-code test searches with, so only the promotional message varies.
 * Confirmed live in specs/102-e2e-wiring/exploration.md (T202): the only valid-length pair showing seats.
 */
export const PROMO_TRIP: TripSelection = { departing: 'July', returning: 'December (two years from now)' };
