---
id: TC-US1-01
story: US1
rules: S1
assumptions: []
priority: high
status: active
traced_by: "tests/e2e/search-flow.spec.ts"
tags: ["@US1", "@TC-US1-01"]
---

# The search form has departure, return and promotional code fields

- **Given** the search page is open,
- **When** its fields are read by accessible name,
- **Then** there is a field named for departure, one for return and one for the promotional code.

Interpretation: `specs/001-search-flow/interpretation.md`.
