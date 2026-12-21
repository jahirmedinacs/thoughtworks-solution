---
id: TC-US3-01
story: US3
rules: N1
assumptions: [C1, C2]
priority: high
status: active
traced_by: "tests/e2e/home-navigation.spec.ts"
tags: ["@US3", "@TC-US3-01", "@assumption-C1", "@assumption-C2"]
---

# The book link is visible without scrolling on every page

- **Given** any page of the site at the desktop or phone viewport,
- **When** the page has loaded,
- **Then** the book link is fully inside the viewport without scrolling.

Interpretation: `specs/003-home-navigation/interpretation.md`.
