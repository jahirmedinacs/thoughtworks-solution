---
id: TC-US4-02
story: US4
rules: RD1
assumptions: [B2]
priority: high
status: active
traced_by: "tests/e2e/return-dates.spec.ts"
tags: ["@US4", "@TC-US4-02", "@assumption-B2"]
---

# A return exactly 12 months later is accepted

- **Given** a trip whose return is exactly 12 months after a future departure,
- **When** the search is submitted,
- **Then** the result shows one of the two seat messages, not the schedule message.

Interpretation: `specs/004-return-dates/interpretation.md`.
