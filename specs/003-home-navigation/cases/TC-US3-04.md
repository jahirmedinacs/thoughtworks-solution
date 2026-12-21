---
id: TC-US3-04
story: US3
rules: N3
assumptions: []
priority: low
status: active
traced_by: "tests/e2e/home-navigation.spec.ts"
tags: ["@US3", "@TC-US3-04"]
---

# The logo and the report link do not overlap

- **Given** any page of the site,
- **When** the logo and the report link are measured,
- **Then** both are present and their boxes share no area.

Interpretation: `specs/003-home-navigation/interpretation.md`.
