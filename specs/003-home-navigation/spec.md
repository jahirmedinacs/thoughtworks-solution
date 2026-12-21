# Feature Specification: Link to the home page

**Feature**: `003-home-navigation` · **Source**: MarsAir Problem Definition, story #3 · **Status**: Specified; tests written and wired (`specs/102-e2e-wiring` T201–T212); live defects logged as MARSAIR-1 to MARSAIR-10 and registered as known defects (T213)

## User story (as written)

As a MarsAir Sales Director (Mark), I want potential customers to be able to go back to the flight search from anywhere on the site, so that they are guided towards booking trips.

## Acceptance criteria (as written, typos kept)

| ID | Criterion |
| --- | --- |
| N1 | "Book a ticket to the red planet now!" should apperar somewhere prominent on the page. |
| N2 | Clicking it takes the user to the home page. |
| N3 | Clicking the MarsAir logo on the top left should also take the user to the home page. |

## Where the rest lives

- **Interpretation:** `interpretation.md` turns ambiguous criteria into numbered assumptions, each with its question for the stakeholder.
- **Cases:** `cases/`, one file per baseline case; this file never lists them.
- **Tests:** `tests/e2e/home-navigation.spec.ts`.
