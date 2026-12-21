# Story 2 promotional codes: our interpretation

Story 2 defines promotional codes loosely, so this suite tests against an explicit interpretation of it. The rule is judged **strictly, exactly as typed**; every lenient alternative is an open question for the stakeholder, never a silent guess. The executable form of this page is `src/domain/promo-code.ts` (the test oracle).

## Rules taken from the story

| ID | Rule | Story text it comes from |
| --- | --- | --- |
| R1 | Format `XX9-XXX-999`: `X` is a letter, `9` is a digit, hyphens at positions 4 and 8, 11 characters | "Promotional codes are in the format XX9-XXX-999." |
| R2 | Letters are random; of the four digits, the first is the discount, the next two are random, the last is the check digit | "Characters are all random", "The next two digits are random" |
| R3 | Discount = first digit × 10% | "The first digit indicates the discount percentage (2 = 20%, 3 = 30% etc)." |
| R4 | Check digit = (sum of the other three digits) mod 10 | "The final digit is a check digit; it is equal to the sum of all other digits modulo 10" |
| R5 | Valid code: `Promotional code [code] used: [discount]% discount!` | Acceptance criterion, valid code |
| R6 | Anything else: `Sorry, code [invalid promo code] is not valid` | Acceptance criterion, otherwise |

## Our assumptions

| ID | Assumption | Why | Question for the stakeholder |
| --- | --- | --- | --- |
| A1 | Letters are uppercase A–Z only; lowercase, accented letters, letters from other scripts and full-width or look-alike letters are rejected. Validation must be consistent: a field that accepts some non-ASCII letters and rejects others has no definable rule, so that is a defect whichever set is intended | The format and both examples use uppercase only | Are codes case-insensitive? Are non-Latin letters ever issued? If so, which ones? |
| A2 | No normalisation: surrounding spaces are not trimmed, case is not folded | One consistent principle: exact match | Should pasted codes with spaces be trimmed? |
| A3 | Discount digit `0` is rejected; `1`–`9` give 10%–90% | A 0% discount is not a promotion | Which discounts are legitimate? Is 90% intended? |
| A4 | Only the four digit positions hold digits, so the check uses exactly three digits | Follows from R1 and A1 | (Resolved by A1) |
| A5 | An empty field means no code: no promotional message at all | The field is optional; "otherwise" cannot mean "nothing typed" | Confirm no message when the field is empty |
| A6 | Messages are compared after collapsing whitespace | Browsers collapse whitespace when rendering text | None (test mechanics) |
| A7 | The rejection message echoes the input exactly as typed | "[invalid promo code]" | None |

## Business risk found in the rule itself

The rule is only a formula, so it is a weak control:

- **Forgeable:** anyone who knows the rule can create a valid code for any discount up to 90%.
- **Digit swap:** the check digit is a plain sum, so swapping the discount digit with a random digit keeps it valid. Example: `AF3-FJK-418` (30%) and `AF4-FJK-318` (40%) are both valid.
- **Guessable:** about 1 in 10 well-formed random codes passes the check.

Tests in TC-US2-04 expect these codes to be **accepted**, because that is what the rule says; they carry `@business-risk` so the report surfaces them for a decision. Question for the stakeholder: should valid codes come from a list of issued codes rather than a formula, and is there a limit on attempts?

## Dataset and sampling

- **Generator:** `tools/generate-promo-codes.ts` (`mise run data:promo`) writes `src/data/promo-codes.dataset.json` with a fixed seed, so the file never changes unless the rule or generator does.
- **Single defect:** every invalid code breaks exactly one rule, so a failure points at one rule. Its three digits also add up to 9 or less, so its check digit never wraps: how the application handles wraparound (TC-US2-03) can never decide an invalid code's result. Before this, about two thirds of the invalid codes needed a wraparound and the live app rejected them for that reason alone, so those tests passed without testing their own rule.
- **Self-check:** each code is built by intent and re-judged by the oracle; any disagreement or duplicate aborts generation.
- **Per run:** each sub-scenario draws a seeded random sample (`pick`). The seed is set once per run (`TEST_SEED`), shared by all workers, and recorded as a test annotation; titles exclude it so Allure history follows each code across runs. Replay a run with `TEST_SEED=<seed>`. Nightly runs set `PICK_ALL=1` to run every code.
- **Search used:** one fixed trip with seats (`src/data/trips.ts`), so only the promotional message varies. This is the only trip that shows seats, and it departs in the past (Story 1, B4): if that defect is fixed, the promo tests and TC-US1-08 need another trip with seats. Question for the stakeholder: can tests control availability?

| Case | Sub-scenarios | Codes | Picked per run | Expected | Tags |
| --- | --- | --- | --- | --- | --- |
| TC-US2-01 | Story examples | 2 | all | Applied | |
| TC-US2-02 | One per discount, 10%–90% | 9 × 3 | 1 each | Applied | |
| TC-US2-03 | Digit sum of 10 or more | 8 | 2 | Applied | |
| TC-US2-04 | Digit swap keeps the check digit | 6 | 2 | Applied | `@business-risk` |
| TC-US2-05 | Wrong check digit | 8 | 2 | Rejected | |
| TC-US2-06 | Discount digit 0, check digit correct | 6 | 2 | Rejected | `@assumption-A3` |
| TC-US2-07 | Lowercase letters | 6 | 2 | Rejected | `@assumption-A1` |
| TC-US2-08 | Surrounding whitespace, whitespace only | 7 | 2 | Rejected | `@assumption-A2` |
| TC-US2-09 | Missing or wrong separators | 8 | 2 | Rejected | |
| TC-US2-10 | Segments too short or too long | 8 | 2 | Rejected | |
| TC-US2-11 | Digits, letters or symbols in the wrong position | 8 | 2 | Rejected | |
| TC-US2-12 | Accented, other-script, full-width and look-alike letters, one per kind | 8 | 2 | Rejected | `@assumption-A1` |
| TC-US2-13 | Empty field | 1 | all | No message | `@assumption-A5` |

A run on main exercises 32 codes per browser; a nightly run exercises all 103.

## Out of scope here

Interactions with the other stories (a valid code with no seats, or with an invalid schedule) are left to the search cases; which message wins there is an open question for the stakeholder.
