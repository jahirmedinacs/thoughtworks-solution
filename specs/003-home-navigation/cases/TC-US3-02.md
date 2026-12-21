---
id: TC-US3-02
story: US3
rules: N2
assumptions: [C2, C3]
priority: high
status: active
traced_by: "tests/e2e/home-navigation.spec.ts"
tags: ["@US3", "@TC-US3-02", "@assumption-C2", "@assumption-C3"]
---

# The book link opens the home page from every page

- **Given** any page of the site,
- **When** the book link is clicked,
- **Then** the search form at the base path is shown.

Interpretation: `specs/003-home-navigation/interpretation.md`.
