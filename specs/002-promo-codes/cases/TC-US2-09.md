---
id: TC-US2-09
story: US2
rules: R1, R6
assumptions: []
priority: medium
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "invalid separators"
tags: ["@US2", "@TC-US2-09"]
---

# Missing or wrong separators are rejected

- **Given** a search for the fixed trip with seats and a code with hyphens missing or replaced,
- **When** the search is submitted,
- **Then** the result shows the rejection message.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
