/**
 * Flight schedule (Stories 1 and 4) as this suite interprets it.
 *
 * Assumptions B1-B7 and the questions they raise: specs/001-search-flow/interpretation.md
 * and specs/004-return-dates/interpretation.md. Everything here works in whole months,
 * because the dropdowns only offer months.
 */

export const PLACEHOLDER = 'Select...';

/** The current month, captured once per run (TEST_TODAY) so a run never straddles a month change. */
export type Today = { readonly year: number; readonly month: number };
export type FlightMonth = { readonly year: number; readonly month: 7 | 12 };
export type TripClass = 'before' | 'same' | 'short' | 'boundary' | 'long';

export const todayFrom = (isoDate: string): Today => ({
  year: Number(isoDate.slice(0, 4)),
  month: Number(isoDate.slice(5, 7)),
});

const monthIndex = (m: { year: number; month: number }): number => m.year * 12 + (m.month - 1);
export const monthsBetween = (from: { year: number; month: number }, to: { year: number; month: number }): number =>
  monthIndex(to) - monthIndex(from);

// B1: labels are relative to the current calendar year.
const BASE_MONTH = { July: 7, December: 12 } as const;
const YEAR_SUFFIXES = ['', ' (next year)', ' (two years from now)'] as const;

export function labelOf(flight: FlightMonth, today: Today): string {
  const suffix = YEAR_SUFFIXES.at(flight.year - today.year);
  if (suffix === undefined) throw new Error(`No label for ${flight.month}/${flight.year} in ${today.year}`);
  return `${flight.month === 7 ? 'July' : 'December'}${suffix}`;
}

/** The flight month a label stands for, or null for the placeholder or an unknown label. */
export function resolveLabel(label: string, today: Today): FlightMonth | null {
  for (const [name, month] of Object.entries(BASE_MONTH)) {
    for (const [offset, suffix] of YEAR_SUFFIXES.entries()) {
      if (label === `${name}${suffix}`) return { year: today.year + offset, month: month as 7 | 12 };
    }
  }
  return null;
}

/** B2 + B3: whole months between departure and return decide the class; exactly 12 is valid. */
export function classifyTrip(departure: FlightMonth, ret: FlightMonth): TripClass {
  const months = monthsBetween(departure, ret);
  if (months < 0) return 'before';
  if (months === 0) return 'same';
  if (months < 12) return 'short';
  return months === 12 ? 'boundary' : 'long';
}

/** B4: a month before the current month is in the past; the current month is still searchable. */
export const isPast = (flight: FlightMonth, today: Today): boolean => monthsBetween(today, flight) < 0;

/** B4: every July and December from the current month to 24 months ahead, inclusive, in order. */
export function searchableFlights(today: Today): FlightMonth[] {
  const flights: FlightMonth[] = [];
  for (let year = today.year; year <= today.year + 2; year++) {
    for (const month of [7, 12] as const) {
      const ahead = monthsBetween(today, { year, month });
      if (ahead >= 0 && ahead <= 24) flights.push({ year, month });
    }
  }
  return flights;
}

/** What each dropdown should offer today: the placeholder, then the searchable months. */
export const expectedOptions = (today: Today): string[] => [
  PLACEHOLDER,
  ...searchableFlights(today).map((flight) => labelOf(flight, today)),
];

export type SearchExpectation =
  | { readonly kind: 'impossible-schedule' } // B3, B7
  | { readonly kind: 'not-available' } // B4 past departure, B6 incomplete search
  | { readonly kind: 'searchable' }; // B5: available or sold out; which one is hidden state

/** The oracle for one search. The schedule rule wins over everything else. */
export function expectSearch(departing: string, returning: string, today: Today): SearchExpectation {
  const departure = resolveLabel(departing, today);
  const ret = resolveLabel(returning, today);
  if (departure === null || ret === null) return { kind: 'not-available' };
  const trip = classifyTrip(departure, ret);
  if (trip === 'before' || trip === 'same' || trip === 'short') return { kind: 'impossible-schedule' };
  if (isPast(departure, today)) return { kind: 'not-available' };
  return { kind: 'searchable' };
}
