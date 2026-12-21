# Story 3 link to the home page: our interpretation

Story 3 relies on words with no measurable meaning ("prominent", "anywhere on the site", "top left"), so this suite gives each one a definition. The executable form is `src/domain/geometry.ts` (positions) and `src/data/site-pages.ts` (where the checks run).

## Rules taken from the story

| ID | Rule | Story text it comes from |
| --- | --- | --- |
| N1 | "Book a ticket to the red planet now!" appears prominently | "should apperar somewhere prominent on the page" |
| N2 | Clicking it opens the home page | "Clicking it takes the user to the home page." |
| N3 | Clicking the MarsAir logo at the top left opens the home page | "Clicking the MarsAir logo on the top left should also take the user to the home page." |

## Our assumptions

| ID | Assumption | Why | Question for the stakeholder |
| --- | --- | --- | --- |
| C1 | "Prominent" means fully visible without scrolling, at a desktop viewport (1280 × 720) and a phone viewport (390 × 844) | The closest measurable reading | What does prominent mean to you? |
| C2 | "Anywhere on the site" means: the search page; the results page with a searchable trip, an impossible schedule, and a promotional code; the report-an-issue page | Every page a customer can reach; the problem-definition page is exercise documentation | Is the report page part of the site? |
| C3 | The home page is the search form at the candidate's base path | It is where searches start | None |
| C4 | "Top left" means entirely inside the viewport's top-left quarter, at the desktop viewport | The closest measurable reading | None |

## Things to check on the live app

- On the home page the book text appears as a heading; it must be a link on every page.
- The logo and the "Report an issue" link both claim the top-left corner; they must not overlap.
- The mockup's tagline "Nonononon | Ononononon" is placeholder text and should not ship.
- The report-an-issue page is opened, never submitted: those reports are graded deliverables, and automation must never file one.

## Cases

| Case | Checks | Runs on | Tags |
| --- | --- | --- | --- |
| TC-US3-01 | Book link fully visible without scrolling | 5 pages × 2 viewports | `@assumption-C1`, `@assumption-C2` |
| TC-US3-02 | Book link opens the home page | 5 pages | `@assumption-C2`, `@assumption-C3` |
| TC-US3-03 | Logo sits top left (soft check) and opens the home page | 5 pages | `@assumption-C2`, `@assumption-C3`, `@assumption-C4` |
| TC-US3-04 | Logo and report link are present and do not overlap | 5 pages | |
