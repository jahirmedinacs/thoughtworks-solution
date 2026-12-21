---
id: TC-US4-03
story: US4
rules: RD1
assumptions: [B3]
priority: medium
status: active
traced_by: "tests/e2e/return-dates.spec.ts"
tags: ["@US4", "@TC-US4-03", "@assumption-B3"]
---

# A return before departure is rejected

- **Given** a trip whose return month is before the departure month,
- **When** the search is submitted,
- **Then** the result shows the schedule message.

Interpretation: `specs/004-return-dates/interpretation.md`.
