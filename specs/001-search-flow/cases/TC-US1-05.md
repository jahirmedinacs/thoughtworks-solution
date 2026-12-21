---
id: TC-US1-05
story: US1
rules: S4, S5
assumptions: [B5]
priority: medium
status: active
traced_by: "tests/e2e/search-flow.spec.ts"
tags: ["@US1", "@TC-US1-05", "@assumption-B5"]
---

# The same trip gives the same answer

- **Given** a searchable trip,
- **When** it is searched three times, in every browser,
- **Then** every search gives the same verdict, and that verdict is available or sold out.

Interpretation: `specs/001-search-flow/interpretation.md`.
