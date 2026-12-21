---
id: TC-US1-02
story: US1
rules: S2, S3
assumptions: []
priority: high
status: active
traced_by: "tests/e2e/search-flow.spec.ts"
tags: ["@US1", "@TC-US1-02"]
---

# Departure options match the schedule for today

- **Given** the search page is open on a known date,
- **When** the departure options are read,
- **Then** they equal the placeholder followed by every July and December from the current month to 24 months ahead.

Interpretation: `specs/001-search-flow/interpretation.md`.
