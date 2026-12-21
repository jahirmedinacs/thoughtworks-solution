# Live App Exploration (`102-e2e-wiring`, T201–T202; T213 triage in §10)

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
  - Home page: first measured as `{ x: 8, y: 21.44, width: 119.06, height: 36 }`, but that was before the stylesheet applied. **Corrected in T213:** once the page has fully loaded, the Home logo is also `{ x: 6, y: -7, width: 347.05, height: 125 }`.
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

1. **Story 1 / wording mismatch (`S4`, `TC-US1-08`, D25):** the seats text says `"Seats available! Call now on 0800 MARSAIR to book!"` (extra `"now on"` compared with the acceptance criterion `"Seats available! Call 0800 MARSAIR to book!"`). With a promotional code, the promotional message is inserted inside the sentence, between `"Seats available!"` and `"Call now on…"` (B8). *(Corrected in T213: an earlier note here said `PICK_ALL=1` would catch this through `TC-US1-04`. It cannot: the only trip with seats departs in the past, so it never enters the trips `TC-US1-04` uses. `TC-US1-08` now checks the wording directly.)*
2. **Story 1 / past departure (`S3`, `B4`, `TC-US1-02`, `TC-US1-03`):** In December 2026, `July` (past month) is still offered in both dropdowns and `July → December (two years from now)` reports seats available.
3. **Story 2 / check-digit wraparound (`R4`, `TC-US2-01`..`04`):** Valid promotional codes whose three digits sum to `>= 10` (requiring `mod 10` wraparound, including Story 2's own example `JJ5-OPQ-320` where `5 + 3 + 2 = 10`) are rejected as `"is not valid"`. Codes with digit sum `< 10` (e.g. `AF3-FJK-418`, `AF4-FJK-318`) are accepted.
4. **Story 2 / non-ASCII letter accepted (`R1`, `A1`, `TC-US2-12`):** `KF2-ÑVP-608` is accepted with `"Promotional code KF2-ÑVP-608 used: 20% discount!"`. *(T213: this is one symptom of the wider defect 10 in §10.)*
5. **Story 3 / missing book-a-ticket link (`N1`, `N2`, `TC-US3-01`, `TC-US3-02`):** `"Book a ticket to the red planet now!"` is an `<h3>` heading rather than a link on Home, and does not appear at all on Results or Report-an-issue pages.
6. **Story 3 / clipped MarsAir logo (`N3`, `C4`, `TC-US3-03`):** The `MarsAir` logo link renders at `y = -7` (clipped 7px above the top edge of the viewport, failing `isInTopLeftQuarter`).
7. **Story 4 / return before or same month as departure (`RD1`, `B3`, `B7`, `TC-US4-03`, `TC-US4-04`, `TC-US4-06`):** Displays `"Sorry, there are no more seats available."` instead of `"Unfortunately, this schedule is not possible. Please try again."` (only positive `< 12` month intervals like `July → December` show the impossible-schedule message).
8. **Routing / trailing slash:** `GET /JahirMedina/` returns HTTP `404` instead of serving or redirecting to `/JahirMedina`.
9. **Security / Reflected HTML Injection — XSS (`D17`, `TC-NF-04` pending seam):** Confirmed with a non-destructive markup probe (`<b>probe</b>` in `promotional_code` on a trip with seats): MarsAir echoes the unescaped input directly into the DOM as `<p class="promo_code">Sorry, code <tt><b>probe</b></tt> is not valid</p>`. (Also confirmed Story 2 `@business-risk` digit-swap forgery works live on sums `< 10`: `AF4-FJK-318` grants a `40% discount!` from `AF3-FJK-418`'s `30%` check digit.)
10. **Story 2 / promo code format not validated (`R1`, `A1`, `A2`, `TC-US2-07`..`12`):** the app reads only the four fixed digit positions (3rd, 9th, 10th, 11th characters) and validates nothing else. It accepts lowercase letters, any letter in any script (all 8 kinds in `TC-US2-12`, so this is not an ASCII-versus-UTF-8 choice: there is no letter rule at all), symbols (`##1-@@@-102` gets 10%), digits in letter positions, wrong separators, extra characters and trailing spaces. The invalid codes that are still rejected pass only because their changed length moves the digits out of those positions.
11. **Story 2 / zero discount accepted (`A3`, `TC-US2-06`, D25):** every discount-digit-0 code is accepted and shown as `"used: 00% discount!"`. This is both a rule defect and a text defect.

---

## 10. T213 Triage

### Run 1: full quick lane, default sample

Run on **2026-12-21** with `mise run test:quick` (runner container, bundled Chromium + Firefox, default seeded sampling): **156 tests, 74 passed, 82 failed**. Every failure maps to a candidate in §9; none is a suite regression (no locator, timeout or wiring failure against an element that exists).

### What run 1 could not see, and the fixes

- **Wording (candidate 1):** no test caught it, and it hid candidate 2 on `TC-US1-06`, which passed on a past departure only because the reworded seats text read as "no message". Added assumption B8, case `TC-US1-08` and the oracle `seatsMessageIsExact`; decision D25 (customer-facing text is legally binding).
- **Masked rejections:** the app rejects every code whose digit sum needs a wraparound (candidate 3), so about two thirds of the invalid codes were rejected for that reason alone and their tests passed without testing their own rule. The generator now gives every invalid code a digit sum of 9 or less (D17 refinement), and `TC-US2-12` has one code per kind of non-ASCII letter (8 codes).

### Run 2: affected cases, every row, isolated dataset

`PICK_ALL=1 mise run test:quick -- --grep "@TC-US1-06|@TC-US1-08|@TC-US2-0[5-9]|@TC-US2-1[0-2]"` after rebuilding the runner image: **150 tests, 76 passed, 74 failed**. Re-exploration with a read-only script the same day confirmed every observation in §1–§9 and the new candidates below.

Run 2 found candidates 10 and 11, now listed in §9.

TC-US2-05 (wrong check digit) passes on every row. TC-US1-06 still passes because candidate 1 hides candidate 2 there; it should start failing once the wording is fixed.

### Registry keys (for when the bugs are logged)

A case ID marks every test in the case, so a case whose rows partly pass is keyed by exact test title, covering every affected dataset row so the registry holds for any `TEST_SEED`.

| Case | Candidate | Key |
| --- | --- | --- |
| `TC-US1-02`, `TC-US1-03` | 2 | case ID |
| `TC-US1-08` | 1 | titles: `the trip with seats`, `the trip with seats and a valid promotional code`, `July → December (two years from now)` |
| `TC-US2-01` | 3 | title: `promo "JJ5-OPQ-320"` |
| `TC-US2-02` | 3 | titles: the 23 codes in this case with digit sum `>= 10` |
| `TC-US2-03`, `TC-US2-04` | 3 | case ID |
| `TC-US2-06` | 11 | case ID |
| `TC-US2-07`, `TC-US2-12` | 10 | case ID |
| `TC-US2-08` | 10 | titles: `promo "FH7-DHU-119 "`, `promo "CB8-AQJ-109 "`, `promo "  ED5-IDA-005  "` |
| `TC-US2-09` | 10 | titles: `promo "EK4 FZC 048"`, `promo "DP5_DHW_207"`, `promo "NP1.YFJ.629"`, `promo "WW3–RXR–159"`, `promo "XU8/SFS/109"` |
| `TC-US2-10` | 10 | titles: `promo "PV4-UWE-1383"`, `promo "ED2-YNS-248-AT7-AGM-007"` |
| `TC-US2-11` | 10 | titles: `promo "2H4-WSK-026"`, `promo "HU5-Q1H-319"`, `promo "S#3-PCO-519"`, `promo "000-000-000"` |
| `TC-US3-01`, `TC-US3-02` | 5 | case ID |
| `TC-US3-03` | 6 (logo at `y = -7` on every page, §6 corrected) | case ID |
| `TC-US4-03`, `TC-US4-04`, `TC-US4-06` | 7 | case ID |

Candidates 8 (trailing slash) and 9 (reflected HTML injection, pending `TC-NF-04` seam) have no running test and need no entry.

**Blocked on the human:** the tracker (`/JahirMedina/issues`) still lists no issues, and every entry needs its tracker bug ID (Principle V). The automation never submits the report form (Principle X). Log candidates 1, 2, 3, 5, 6, 7, 10 and 11, then add one `KNOWN_DEFECTS` entry per key above and re-run the full suite with `PICK_ALL=1`; the expected result is a green run.
