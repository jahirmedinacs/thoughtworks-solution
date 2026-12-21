---
id: TC-US1-06
story: US1
rules: S3
assumptions: [B4]
priority: medium
status: active
traced_by: "tests/e2e/search-flow.spec.ts"
tags: ["@US1", "@TC-US1-06", "@assumption-B4"]
---

# A past departure is never reported as available

- **Given** a trip of valid length whose departure month has passed,
- **When** the search is submitted,
- **Then** the result shows no part of the seats-available message, in any wording (its "Seats available!" opening or its "0800 MARSAIR" phone number).

Interpretation: `specs/001-search-flow/interpretation.md`.
