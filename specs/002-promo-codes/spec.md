# Feature Specification: Promotional codes

**Feature**: `002-promo-codes` · **Source**: MarsAir Problem Definition, story #2 · **Status**: Specified; tests written and wired (`specs/102-e2e-wiring` T201–T212); live defects logged as MARSAIR-1 to MARSAIR-10 and registered as known defects (T213)

## User story (as written)

As a MarsAir Sales Director (Mark), I want to distribute promotional codes to customers, so that they get discounts and are more tempted to purchase tickets.

## Acceptance criteria (as written, typos kept)

| ID | Criterion |
| --- | --- |
| R1 | Promotional codes are in the format XX9-XXX-999. |
| R2 | Characters are all random. The next two digits are random. |
| R3 | The first digit indicates the discount percentage (2 = 20%, 3 = 30% etc). |
| R4 | The final digit is a check digit; it is equal to the sum of all other digits modulo 10, eg: AF3-FJK-41?: 3 + 4 + 1 = 8, so the complete promotional code is AF3-FJK-418; JJ5-OPQ-32?: 5 + 3 + 2 = 10, so the complete promotional code is JJ5-OPQ-320. |
| R5 | When a valid code is entered, the search result should have a "Promotional code [code] used: [discount]% discount!" message. |
| R6 | Otherwise, show "Sorry, code [invalid promo code] is not valid". |

## Where the rest lives

- **Interpretation:** `interpretation.md` turns ambiguous criteria into numbered assumptions, each with its question for the stakeholder.
- **Cases:** `cases/`, one file per baseline case; this file never lists them.
- **Tests:** `tests/e2e/promo-codes.spec.ts`.
