---
id: TC-US1-08
story: US1
rules: S4
assumptions: [B8]
priority: high
status: active
traced_by: "tests/e2e/search-flow.spec.ts"
tags: ["@US1", "@TC-US1-08", "@assumption-B8"]
---

# The seats message is shown word for word

- **Given** a trip of 12 months or more, with or without a valid promotional code,
- **When** the search is submitted and any part of the seats-available message shows (its "Seats available!" opening or its "0800 MARSAIR" phone number, in any wording or case),
- **Then** the result contains the exact sentence `Seats available! Call 0800 MARSAIR to book!` in one piece, with nothing inserted inside it.

Customer-facing text is legally binding (D25): a reworded, split or interrupted seats message is a defect, not a matter of style. A result without any seats message (sold out, impossible schedule) passes this case; other cases judge those.

Interpretation: `specs/001-search-flow/interpretation.md`.
