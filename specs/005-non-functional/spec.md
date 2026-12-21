# Feature Specification: Non-functional requirements

**Feature**: `005-non-functional` · **Source**: MarsAir Problem Definition, backstory · **Status**: Deferred by decision D15 (except cross-browser similarity)

## Requirements from the backstory (as written)

| ID | Requirement |
| --- | --- |
| Q1 | "It needs to look relatively similar across all commonly used browsers in use today, but doesn't have to be pixel-perfect." |
| Q2 | "The UI needs to be attractive, but with no bells and whistles." |

## How each is handled

- **Q1, cross-browser similarity:** covered without visual baselines. The real-browser lane runs every end-to-end case in real Chrome, real Edge and Playwright Firefox, and step screenshots for the same case sit side by side under `reports/evidence/<case-id>/`. Automated visual comparison is deferred (TC-NF-02).
- **Q2, attractive UI:** not testable as written; raised with the stakeholder, never automated.
- **Deferred checks:** accessibility, visual regression, performance and the remaining security checks are pending cases below, each with its reason, so reports show them as deliberate decisions. Testing effort follows product risk and maturity: on a site with broken styling that posts its search form back to itself, these results would be noise.

## Cases

`cases/TC-NF-01` to `TC-NF-04`, all `status: pending`.
