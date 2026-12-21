---
id: TC-US4-06
story: US4
rules: RD1
assumptions: [B7]
priority: medium
status: active
traced_by: "tests/e2e/return-dates.spec.ts"
tags: ["@US4", "@TC-US4-06", "@assumption-B7"]
---

# An impossible schedule shows its message alone

- **Given** an impossible trip and a valid promotional code,
- **When** the search is submitted,
- **Then** the result shows the schedule message and no promotional message.

Interpretation: `specs/004-return-dates/interpretation.md`.
