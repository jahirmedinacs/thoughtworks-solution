---
id: TC-US3-03
story: US3
rules: N3
assumptions: [C2, C3, C4]
priority: high
status: active
traced_by: "tests/e2e/home-navigation.spec.ts"
tags: ["@US3", "@TC-US3-03", "@assumption-C2", "@assumption-C3", "@assumption-C4"]
---

# The logo sits top left and opens the home page from every page

- **Given** any page of the site at the desktop viewport,
- **When** the logo is checked and clicked,
- **Then** it lies in the top-left quarter and the search form at the base path is shown.

Interpretation: `specs/003-home-navigation/interpretation.md`.
