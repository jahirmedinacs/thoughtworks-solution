---
id: TC-US2-01
story: US2
rules: R1-R5
assumptions: []
priority: high
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "spec examples"
tags: ["@US2", "@TC-US2-01"]
---

# Story examples are accepted

- **Given** a search for the fixed trip with seats and the two codes from Story 2 (AF3-FJK-418, JJ5-OPQ-320),
- **When** the search is submitted,
- **Then** the result shows "Promotional code [code] used: [discount]% discount!" with 30% and 50%.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
