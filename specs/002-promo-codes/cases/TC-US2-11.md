---
id: TC-US2-11
story: US2
rules: R1, R6
assumptions: []
priority: medium
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "invalid character class"
tags: ["@US2", "@TC-US2-11"]
---

# Characters in the wrong position are rejected

- **Given** a search for the fixed trip with seats and a code with a digit, letter or symbol where the format forbids it,
- **When** the search is submitted,
- **Then** the result shows the rejection message.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
