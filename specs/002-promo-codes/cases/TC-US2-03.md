---
id: TC-US2-03
story: US2
rules: R4, R5
assumptions: []
priority: medium
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "valid with check digit wrap"
tags: ["@US2", "@TC-US2-03"]
---

# A check digit that wraps past 10 is accepted

- **Given** a search for the fixed trip with seats and a valid code whose three digits sum to 10 or more,
- **When** the search is submitted,
- **Then** the result shows the applied message; the check digit is the sum modulo 10.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
