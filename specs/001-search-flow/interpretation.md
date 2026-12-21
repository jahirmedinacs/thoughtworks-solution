# Story 1 basic search: our interpretation

Story 1 leaves the meaning of its dates and its seat data undefined, so this suite tests against an explicit schedule model. Stories 1 and 4 share it. Its executable form is `src/domain/schedule.ts` (dates) and `src/domain/search-outcome.ts` (reading results).

## Rules taken from the story

| ID | Rule | Story text it comes from |
| --- | --- | --- |
| S1 | The search form has a departure field and a return field | "There should be 'departure' and 'return' fields on a search form." |
| S2 | Flights exist only in July and December, in both directions | "Flights leave every six months, in July and December, both ways." |
| S3 | Trips in the next two years are searchable | "Trips for the next two years should be searchable." |
| S4 | Seats left: `Seats available! Call 0800 MARSAIR to book!` | Acceptance criterion |
| S5 | No seats left: `Sorry, there are no more seats available.` | Acceptance criterion |

## Our assumptions (shared with Story 4)

| ID | Assumption | Why | Question for the stakeholder |
| --- | --- | --- | --- |
| B1 | Labels are relative to the current calendar year: "July" and "December" mean this year, "(next year)" adds one, "(two years from now)" adds two | Matches the live labels; reading "July" as the next July would duplicate "July (next year)" | Which month does each label mean today? |
| B2 | Exactly 12 months between departure and return is valid | "Less than 1 year" excludes exactly one year | Is a 12-month trip valid? |
| B3 | A return before, or in the same month as, the departure gets the schedule message | Literally "less than 1 year from the departure" | Same message for a return before departure? |
| B4 | Searchable months run from the current month to 24 months ahead, inclusive; a month before the current one is past and never reported as available | "the next two years"; the current month may still have a flight | Should past months be offered at all? |
| B5 | Seat availability is hidden state: a searchable trip shows exactly one of the two seat messages, and the same trip gives the same answer on repeats and across browsers | No source defines which flights are sold out | Which flights are sold out? Can tests control availability? |
| B6 | A search with a dropdown left on "Select..." never reports seats | No criterion covers an incomplete search | What should an incomplete search show? |
| B7 | An impossible schedule shows its message alone: no seat message, no promotional message | Nothing can be booked or discounted | Which message wins when two apply? |
| B8 | The seats-available message is shown word for word and in one piece: with a promotional code, the promotional message comes before or after it, never inside it | Customer-facing text is legally binding (D25); a split or reworded sentence is no longer the sentence the criterion promises | May the seats message be split or reworded at all? |

## How results are read

- **Exact wording from the acceptance criteria, and binding.** Customer-facing text is legally binding (D25): any deviation from a criterion's wording is a defect, not a question. The mockup says "Call now on 0800 MARSAIR to book!" and the live app shows that wording; the criteria win, so the live wording is a defect (TC-US1-08). The mockup also labels the return field "Arrival", which stays a question because the criterion only names the fields.
- **Text, not structure:** a result is the normalised text of the results area, so tests survive markup changes; the verdict is `available`, `sold-out`, `impossible-schedule`, `none` or `conflict` (more than one message at once).
- **Today is captured once per run** (`TEST_TODAY`, UTC) and recorded on each date-dependent test, so a run never straddles a month change and every result can be replayed.

## What the dropdowns should offer today

On 21 December 2026 the model expects: `Select...`, `December`, `July (next year)`, `December (next year)`, `July (two years from now)`, `December (two years from now)`. The live app also offers `July`, which under B1 is July 2026, already past: TC-US1-02 and TC-US1-03 are expected to fail and become known defects once logged.

## Cases

| Case | Checks | Picked per run | Tags |
| --- | --- | --- | --- |
| TC-US1-01 | Form has fields named for departure, return and promotional code | 1 test | |
| TC-US1-02 | Departure options equal the model for today | 1 test | |
| TC-US1-03 | Return options equal the model for today | 1 test | |
| TC-US1-04 | A searchable trip shows exactly one seat message | Traced by TC-US4-02 and TC-US4-05 tests | |
| TC-US1-05 | Same trip, same answer: three repeats agree, verdict kept for cross-browser comparison | 2 trips | `@assumption-B5` |
| TC-US1-06 | A past departure is never reported as available | 2 trips; skipped when nothing is past | `@assumption-B4` |
| TC-US1-07 | An incomplete search never reports seats | 2 of 13 combinations | `@assumption-B6` |
| TC-US1-08 | Any seats message is word for word and in one piece | The trip with seats, without and with a valid code, plus 2 trips of valid length | `@assumption-B8` |

Nightly runs (`PICK_ALL=1`) use every trip and combination.

**Why TC-US1-08 exists on its own:** verdicts are read from the exact wording, so a reworded seats message reads as no seat message at all (`none`). So the cases that accept either seat message (TC-US1-04) fail only on a trip with seats. TC-US1-08 checks the wording directly, so a reworded message always fails one case. The cases that forbid seats (TC-US1-06, TC-US1-07) look for any part of the seats message in any wording (`showsSeatsMessage`), so a reworded message cannot make them pass. They used to compare against the exact verdict, and on 21 December 2026 TC-US1-06 passed on `July` → `December (two years from now)`, a past departure that shows seats, only because its seats message is reworded.
