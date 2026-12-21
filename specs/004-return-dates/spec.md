# Feature Specification: Invalid return dates

**Feature**: `004-return-dates` · **Source**: MarsAir Problem Definition, story #4 · **Status**: Specified; tests written and wired (`specs/102-e2e-wiring` T201–T212); live defects logged as MARSAIR-1 to MARSAIR-10 and registered as known defects (T213)

## User story (as written)

As a MarsAir Sales Director (Mark), I want to prevent potential customers from searching for invalid trips, so that they don't waste time, and book valid ones.

## Acceptance criteria (as written, typos kept)

| ID | Criterion |
| --- | --- |
| RD1 | "Unfortunately, this schedule is not possible. Please try again." displayed when return date is less than 1 year from the departure. |

## Where the rest lives

- **Interpretation:** `interpretation.md` turns ambiguous criteria into numbered assumptions, each with its question for the stakeholder.
The schedule model and assumptions B1-B7 are shared with Story 1: `specs/001-search-flow/interpretation.md`.

- **Cases:** `cases/`, one file per baseline case; this file never lists them.
- **Tests:** `tests/e2e/return-dates.spec.ts`.
