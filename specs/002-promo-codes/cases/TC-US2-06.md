---
id: TC-US2-06
story: US2
rules: R3, R6
assumptions: [A3]
priority: medium
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "invalid zero discount"
tags: ["@US2", "@TC-US2-06", "@assumption-A3"]
---

# A zero discount is rejected

- **Given** a search for the fixed trip with seats and a well-formed code with discount digit 0 and a correct check digit,
- **When** the search is submitted,
- **Then** the result shows the rejection message.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
