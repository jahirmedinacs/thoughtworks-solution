---
id: TC-US1-03
story: US1
rules: S2, S3
assumptions: []
priority: high
status: active
traced_by: "tests/e2e/search-flow.spec.ts"
tags: ["@US1", "@TC-US1-03"]
---

# Return options match the schedule for today

- **Given** the search page is open on a known date,
- **When** the return options are read,
- **Then** they equal the same list as the departure options.

Interpretation: `specs/001-search-flow/interpretation.md`.
