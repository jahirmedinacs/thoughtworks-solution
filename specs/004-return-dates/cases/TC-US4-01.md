---
id: TC-US4-01
story: US4
rules: RD1
assumptions: []
priority: high
status: active
traced_by: "tests/e2e/return-dates.spec.ts"
tags: ["@US4", "@TC-US4-01"]
---

# A return 5 or 7 months after departure is rejected

- **Given** a trip whose return is 5 or 7 months after departure,
- **When** the search is submitted,
- **Then** the result shows the schedule message.

Interpretation: `specs/004-return-dates/interpretation.md`.
