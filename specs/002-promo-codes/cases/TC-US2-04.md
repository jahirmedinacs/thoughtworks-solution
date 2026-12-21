---
id: TC-US2-04
story: US2
rules: R4, R5
assumptions: []
priority: medium
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "valid after digit swap"
tags: ["@US2", "@TC-US2-04", "@business-risk"]
---

# A digit swap that keeps the check digit is accepted

- **Given** a search for the fixed trip with seats and a valid code with its discount digit and first random digit swapped,
- **When** the search is submitted,
- **Then** the result shows the applied message with the higher discount (business risk: the rule allows it).

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
