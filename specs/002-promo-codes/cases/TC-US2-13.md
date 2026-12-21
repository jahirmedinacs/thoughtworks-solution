---
id: TC-US2-13
story: US2
rules: R5, R6
assumptions: [A5]
priority: medium
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "no code entered"
tags: ["@US2", "@TC-US2-13", "@assumption-A5"]
---

# An empty field shows no promotional message

- **Given** a search for the fixed trip with seats and an empty promotional code field,
- **When** the search is submitted,
- **Then** the result shows no promotional message at all.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
