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

/** R1 + A1: two uppercase letters, the discount digit, hyphen, three uppercase letters, hyphen, three digits. */
export const PROMO_FORMAT = /^[A-Z]{2}[0-9]-[A-Z]{3}-[0-9]{3}$/;

export type RejectReason = 'format' | 'zero-discount' | 'checksum';

export type PromoVerdict =
  | { readonly kind: 'absent' }
  | { readonly kind: 'applied'; readonly discountPercent: number; readonly message: string }
  | { readonly kind: 'rejected'; readonly reason: RejectReason; readonly message: string };

/** R4: the check digit is the sum of the three other digits, modulo 10. */
export const checkDigit = (discount: number, random1: number, random2: number): number =>
  (discount + random1 + random2) % 10;

/** Judges one input exactly as typed (A2: no trimming, no case folding). */
export function evaluatePromo(input: string): PromoVerdict {
  if (input === '') return { kind: 'absent' }; // A5

  const reject = (reason: RejectReason): PromoVerdict => ({
    kind: 'rejected',
    reason,
    message: normalizeText(`Sorry, code ${input} is not valid`), // R6 + A7
  });

  if (!PROMO_FORMAT.test(input)) return reject('format');

  const digitAt = (index: number): number => Number(input.charAt(index));
  const discount = digitAt(2);
  if (discount === 0) return reject('zero-discount'); // A3
  if (checkDigit(discount, digitAt(8), digitAt(9)) !== digitAt(10)) return reject('checksum');

  const percent = discount * 10; // R3
  return {
    kind: 'applied',
    discountPercent: percent,
    message: `Promotional code ${input} used: ${percent}% discount!`, // R5
  };
}

/** What the result page should show for this input: the promo message, or null when none is expected. */
export const expectedPromoMessage = (input: string): string | null => {
  const verdict = evaluatePromo(input);
  return verdict.kind === 'absent' ? null : verdict.message;
};
