---
id: TC-US1-04
story: US1
rules: S4, S5
assumptions: []
priority: high
status: active
traced_by: "tests/e2e/return-dates.spec.ts (TC-US4-02, TC-US4-05)"
tags: ["@US1", "@TC-US1-04"]
---

# A searchable trip shows exactly one seat message

- **Given** a trip of 12 months or more with a future departure,
- **When** the search is submitted,
- **Then** the result shows either the seats-available or the no-seats message, never both and never neither.

Interpretation: `specs/001-search-flow/interpretation.md`.
