---
id: TC-US1-07
story: US1
rules: S1
assumptions: [B6]
priority: medium
status: active
traced_by: "tests/e2e/search-flow.spec.ts"
tags: ["@US1", "@TC-US1-07", "@assumption-B6"]
---

# An incomplete search never reports seats

- **Given** a search with a dropdown left on Select...,
- **When** the search is submitted,
- **Then** the result shows no part of the seats-available message, in any wording (its "Seats available!" opening or its "0800 MARSAIR" phone number).

Interpretation: `specs/001-search-flow/interpretation.md`.
