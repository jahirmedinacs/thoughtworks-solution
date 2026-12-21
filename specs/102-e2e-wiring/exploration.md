# Live App Exploration (`102-e2e-wiring`, T201–T202)

Explored on **2026-12-21** using local headed Playwright MCP (`mise run -q agent:mcp`, `--isolated --snapshot-boxes`, no Docker) against `https://marsair.recruiting.thoughtworks.net/JahirMedina`. The "Report an issue" page was opened read-only and never submitted (Constitution Principle X).

---

## 1. Search Form Accessible Names & Roles

| Control | ARIA Role | Accessible Name | HTML Details |
| --- | --- | --- | --- |
| Departure dropdown | `combobox` | `Departing` | `<select id="departing" name="departing">` |
| Return dropdown | `combobox` | `Returning` | `<select id="returning" name="returning">` |
| Promotional code input | `textbox` | `Promotional Code` | `<input type="text" id="promotional_code" name="promotional_code">` |
| Submit button | `button` | `Search` | `<input type="submit" value="Search">` |

Both dropdowns contain the exact same 7 options in order:
`Select...` (`""`), `July` (`"0"`), `December` (`"1"`), `July (next year)` (`"2"`), `December (next year)` (`"3"`), `July (two years from now)` (`"4"`), `December (two years from now)` (`"5"`).

## 2. Trailing Slash & Search Request

- **`GET /JahirMedina`** → **HTTP `200`** (`Mars Airlines: Home`).
- **`GET /JahirMedina/`** (with trailing slash) → **HTTP `404`** (body: `GET /JahirMedina/`).
  - *Implication for capabilities:* `BASE_URL` remains `https://marsair.recruiting.thoughtworks.net/JahirMedina/` (preserving relative sub-paths like `report` → `/JahirMedina/report`), while opening the home page strips the trailing slash (`new URL('.', baseURL).href.replace(/\/$/, '')`).
- **Search request:** `<form action="/JahirMedina" method="post">` sends form-urlencoded `POST /JahirMedina` (`departing`, `returning`, `promotional_code`) and renders results HTML at the same URL (`/JahirMedina`, title `Mars Airlines: Search Results`).

## 3. Results Area Structure

The results container (`#content`) has heading `heading "Search Results" [level=2]` followed exclusively by `<p>` elements (`role="paragraph"`), ending with `<p><a href="javascript:window.history.go(-1)"> Back</a></p>`. No other `<p>` elements exist outside `#content` on the Search Results page, so role-based `page.getByRole('paragraph')` (filtering out the `Back` link paragraph) reads every result message without raw CSS or XPath.

## 4. Promotional Message Placement

When a trip has seats available:
- Valid code (`AF3-FJK-418`):
  ```html
  <h2>Search Results</h2>
  <p>Seats available!</p>
  <p class="promo_code">Promotional code <tt>AF3-FJK-418</tt> used: <strong>30% discount</strong>!</p>
  <p>Call now on 0800 MARSAIR to book!</p>
  <p><a href="javascript:window.history.go(-1)"> Back</a></p>
  ```
- Invalid code (`ZZZ-ZZZ-999`):
  ```html
  <p>Seats available!</p>
  <p class="promo_code">Sorry, code <tt>ZZZ-ZZZ-999</tt> is not valid</p>
  <p>Call now on 0800 MARSAIR to book!</p>
  ```
- Sold-out trip or impossible schedule: promotional code is **not** evaluated or shown.

## 5. "Book a ticket to the red planet now!"

- On the Home page: rendered as `heading "Book a ticket to the red planet now!" [level=3]` (`<h3>`) — **not a link** (`getByRole('link', { name: /Book a ticket to the red planet now!/i })` matches 0 elements).
- On Results pages and the Report-an-issue page: completely absent.

## 6. MarsAir Logo

- Element: `<h1><a href="/JahirMedina"> MarsAir</a></h1>` → `getByRole('link', { name: 'MarsAir' })`.
- Link target: `/JahirMedina`. Clicking it from Results or Report-an-issue navigates back to `https://marsair.recruiting.thoughtworks.net/JahirMedina` (`Mars Airlines: Home`).
- Bounding boxes at `1280×720`:
  - Home page: `{ x: 8, y: 21.44, width: 119.06, height: 36 }` (inside top-left quarter).
  - Results & Report pages: `{ x: 6, y: -7, width: 347.05, height: 125 }` (**`y = -7`**, clipped 7px above the viewport).

## 7. "Report an issue" Link & Page (Read-Only)

- Link: `getByRole('link', { name: 'Report an issue' })`, `href="/JahirMedina/report"`.
- Page URL: `https://marsair.recruiting.thoughtworks.net/JahirMedina/report` (`Mars Airlines:`).
- Structure: `heading "New issue report" [level=2]`, `link "View open issues"` (`/JahirMedina/issues`), `textbox "Title"`, `textbox "Description"`, `combobox "Severity"` (`Select...`, `Critical`, `High`, `Low`), `button "Create"` (never clicked), and `link "Back"`.

## 8. `PROMO_TRIP` Availability Check (T202)

Tested all 10 valid-length pairs live on 2026-12-21:
- **Only `{ departing: 'July', returning: 'December (two years from now)' }`** shows seats (`Seats available! Call now on 0800 MARSAIR to book!`).
- All other 9 valid-length pairs (including the placeholder `July (next year)` → `July (two years from now)`) return `Sorry, there are no more seats available.`.
- Action taken (T202): updated `PROMO_TRIP` in `src/data/trips.ts` to `{ departing: 'July', returning: 'December (two years from now)' }`.

## 9. Bug Candidates Observed (For Human Triage & Tracker Logging)

1. **Story 1 / wording mismatch (`S4`, `TC-US1-04`):** Available-seats text says `"Seats available! Call now on 0800 MARSAIR to book!"` (extra `"now on"` vs acceptance criterion `"Seats available! Call 0800 MARSAIR to book!"`), and when a promo code is present, `"Seats available!"` and `"Call now on 0800 MARSAIR to book!"` are split across separate paragraphs. *(Triage note: because `seatVerdictOf` checks exact `S4` wording, `July → December (two years from now)` resolves to `'none'`; under `PICK_ALL=1` `TC-US1-04` catches the wording mismatch directly while `TC-US1-02`/`03` catch `July` being offered in the past.)*
2. **Story 1 / past departure (`S3`, `B4`, `TC-US1-02`, `TC-US1-03`):** In December 2026, `July` (past month) is still offered in both dropdowns and `July → December (two years from now)` reports seats available.
3. **Story 2 / check-digit wraparound (`R4`, `TC-US2-01`..`04`):** Valid promotional codes whose three digits sum to `>= 10` (requiring `mod 10` wraparound, including Story 2's own example `JJ5-OPQ-320` where `5 + 3 + 2 = 10`) are rejected as `"is not valid"`. Codes with digit sum `< 10` (e.g. `AF3-FJK-418`, `AF4-FJK-318`) are accepted.
4. **Story 2 / non-ASCII letter accepted (`R1`, `A1`, `TC-US2-12`):** `KF2-ÑVP-608` (Spanish `Ñ`, digit sum `8 < 10`) is accepted with `"Promotional code KF2-ÑVP-608 used: 20% discount!"`.
5. **Story 3 / missing book-a-ticket link (`N1`, `N2`, `TC-US3-01`, `TC-US3-02`):** `"Book a ticket to the red planet now!"` is an `<h3>` heading rather than a link on Home, and does not appear at all on Results or Report-an-issue pages.
6. **Story 3 / clipped MarsAir logo (`N3`, `C4`, `TC-US3-03`):** The `MarsAir` logo link renders at `y = -7` (clipped 7px above the top edge of the viewport, failing `isInTopLeftQuarter`).
7. **Story 4 / return before or same month as departure (`RD1`, `B3`, `B7`, `TC-US4-03`, `TC-US4-04`, `TC-US4-06`):** Displays `"Sorry, there are no more seats available."` instead of `"Unfortunately, this schedule is not possible. Please try again."` (only positive `< 12` month intervals like `July → December` show the impossible-schedule message).
8. **Routing / trailing slash:** `GET /JahirMedina/` returns HTTP `404` instead of serving or redirecting to `/JahirMedina`.
9. **Security / Reflected HTML Injection — XSS (`D17`, `TC-NF-04` pending seam):** Confirmed with a non-destructive markup probe (`<b>probe</b>` in `promotional_code` on a trip with seats): MarsAir echoes the unescaped input directly into the DOM as `<p class="promo_code">Sorry, code <tt><b>probe</b></tt> is not valid</p>`. (Also confirmed Story 2 `@business-risk` digit-swap forgery works live on sums `< 10`: `AF4-FJK-318` grants a `40% discount!` from `AF3-FJK-418`'s `30%` check digit.)
