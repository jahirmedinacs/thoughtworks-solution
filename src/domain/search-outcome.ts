/**
 * Reading a search result. The page structure is unknown to the domain, so a result is
 * the normalised text of the results area, and verdicts come from the exact acceptance-
 * criteria wording (the criteria win over the mockup when they disagree).
 */

/** Exact wording from the acceptance criteria of Stories 1 and 4. */
export const MESSAGES = {
  seatsAvailable: 'Seats available! Call 0800 MARSAIR to book!',
  noSeats: 'Sorry, there are no more seats available.',
  impossibleSchedule: 'Unfortunately, this schedule is not possible. Please try again.',
} as const;

/** What the results query returns: the results area's text, whitespace-normalised. */
export type SearchOutcome = { readonly text: string };

export type SeatVerdict = 'available' | 'sold-out' | 'impossible-schedule' | 'none' | 'conflict';

/** One verdict per page: 'conflict' when more than one of the known messages shows. */
export function seatVerdictOf(text: string): SeatVerdict {
  const shown = [
    text.includes(MESSAGES.seatsAvailable) ? 'available' : null,
    text.includes(MESSAGES.noSeats) ? 'sold-out' : null,
    text.includes(MESSAGES.impossibleSchedule) ? 'impossible-schedule' : null,
  ].filter((verdict): verdict is Exclude<SeatVerdict, 'none' | 'conflict'> => verdict !== null);
  if (shown.length > 1) return 'conflict';
  return shown[0] ?? 'none';
}

/** Any part of the seats-available message, in any wording or case: its opening or its phone number. */
const SEATS_MESSAGE_PART = /seats available!|0800\s*MARSAIR/i;

/** True when any part of the seats-available message shows, in any wording (D25): cases that forbid seats use this, not the exact verdict. */
export const showsSeatsMessage = (text: string): boolean => SEATS_MESSAGE_PART.test(text);

/**
 * B8 (D25): customer-facing text is legally binding. When any part of the seats message shows,
 * the whole acceptance-criteria sentence must show, word for word and in one piece.
 * A result with no seats message at all satisfies this rule.
 */
export const seatsMessageIsExact = (text: string): boolean =>
  !showsSeatsMessage(text) || text.includes(MESSAGES.seatsAvailable);

const PROMO_MESSAGE = /Promotional code\b.*?\bused: \d+% discount!|Sorry, code\b.*?\bis not valid/;

/** The promotional-code message on the page, or null when there is none. */
export const promoMessageIn = (text: string): string | null => PROMO_MESSAGE.exec(text)?.[0] ?? null;
