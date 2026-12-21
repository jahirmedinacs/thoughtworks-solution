# Feature Specification: Basic search flow

**Feature**: `001-search-flow` · **Source**: MarsAir Problem Definition, story #1 · **Status**: Specified; tests written and wired (`specs/102-e2e-wiring` T201–T212); live defects logged as MARSAIR-1 to MARSAIR-10 and registered as known defects (T213)

## User story (as written)

As a MarsAir Sales Director (Mark), I want potential customers to be able to search for flights to Mars, so that they see what trips are available.

## Acceptance criteria (as written, typos kept)

| ID | Criterion |
| --- | --- |
| S1 | There should be 'departure' and 'return' fields on a search form. |
| S2 | Flights leave every six months, in July and December, both ways. |
| S3 | Trips for the next two years should be searchable. |
| S4 | If there are seats, display "Seats available! Call 0800 MARSAIR to book!" |
| S5 | If there are no seats, display "Sorry, there are no more seats available." |

## Where the rest lives

- **Interpretation:** `interpretation.md` turns ambiguous criteria into numbered assumptions, each with its question for the stakeholder.
- **Cases:** `cases/`, one file per baseline case; this file never lists them.
- **Tests:** `tests/e2e/search-flow.spec.ts`.
