# Story 4 invalid return dates: our interpretation

Story 4 is tested over every departure and return pair the dropdowns allow, grouped by the whole months between them. The schedule model and its assumptions (B1-B7) are defined in `specs/001-search-flow/interpretation.md`; this page applies B2, B3 and B7.

## Rule taken from the story

| ID | Rule | Story text it comes from |
| --- | --- | --- |
| RD1 | `Unfortunately, this schedule is not possible. Please try again.` when the return is less than one year after the departure | Acceptance criterion |

## The 36 pairs on 21 December 2026

Cells show months from departure to return; ✓ is a valid trip.

| Departure ↓ / Return → | Jul 26 | Dec 26 | Jul 27 | Dec 27 | Jul 28 | Dec 28 |
| --- | --- | --- | --- | --- | --- | --- |
| July (Jul 26) | 0 ✗ | +5 ✗ | +12 ✓ | +17 ✓ | +24 ✓ | +29 ✓ |
| December (Dec 26) | −5 ✗ | 0 ✗ | +7 ✗ | +12 ✓ | +19 ✓ | +24 ✓ |
| July (next year) | −12 ✗ | −7 ✗ | 0 ✗ | +5 ✗ | +12 ✓ | +17 ✓ |
| December (next year) | −17 ✗ | −12 ✗ | −5 ✗ | 0 ✗ | +7 ✗ | +12 ✓ |
| July (two years from now) | ✗ | ✗ | ✗ | ✗ | 0 ✗ | +5 ✗ |
| December (two years from now) | ✗ | ✗ | ✗ | ✗ | ✗ | 0 ✗ |

- The groups never change with the date, because both labels move together: 15 before, 6 same month, 5 short, 4 exactly 12 months, 6 longer.
- Whether a departure is past does change with the date: today the "July" row is past, so its valid trips belong to TC-US1-06, not to this story.
- **Finding:** the two "two years from now" departures have no valid return at all; the form offers trips that cannot exist.

## Cases

| Case | Group | Expected verdict | Picked per run | Tags |
| --- | --- | --- | --- | --- |
| TC-US4-01 | Short: +5 or +7 months | `impossible-schedule` | 2 of 5 | |
| TC-US4-02 | Exactly +12 months, future departure | `available` or `sold-out` | 2 | `@assumption-B2`, also traces TC-US1-04 |
| TC-US4-03 | Return before departure | `impossible-schedule` | 2 of 15 | `@assumption-B3` |
| TC-US4-04 | Same month | `impossible-schedule` | 2 of 6 | `@assumption-B3` |
| TC-US4-05 | More than 12 months, future departure | `available` or `sold-out` | 2 | also traces TC-US1-04 |
| TC-US4-06 | Any impossible pair with a valid promotional code | `impossible-schedule`, no promotional message | 2 of 26 | `@assumption-B7` |

Nightly runs (`PICK_ALL=1`) use every pair in every group.
