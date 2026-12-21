---
id: TC-US2-10
story: US2
rules: R1, R6
assumptions: []
priority: medium
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "invalid length"
tags: ["@US2", "@TC-US2-10"]
---

# Wrong segment lengths are rejected

- **Given** a search for the fixed trip with seats and a code with a segment one character short or long, truncated, or doubled,
- **When** the search is submitted,
- **Then** the result shows the rejection message.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
