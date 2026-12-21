---
id: TC-US2-05
story: US2
rules: R4, R6
assumptions: []
priority: high
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "invalid check digit"
tags: ["@US2", "@TC-US2-05"]
---

# A wrong check digit is rejected

- **Given** a search for the fixed trip with seats and a well-formed code whose last digit is not the sum of the others modulo 10,
- **When** the search is submitted,
- **Then** the result shows "Sorry, code [code] is not valid".

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
