---
id: TC-US2-02
story: US2
rules: R3, R5
assumptions: []
priority: high
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "valid N% discount"
tags: ["@US2", "@TC-US2-02"]
---

# Every discount from 10% to 90% is accepted

- **Given** a search for the fixed trip with seats and a valid code for each discount digit 1 to 9,
- **When** the search is submitted,
- **Then** the result shows the applied message with that digit times 10 percent.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
