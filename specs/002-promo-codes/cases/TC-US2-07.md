---
id: TC-US2-07
story: US2
rules: R1, R6
assumptions: [A1]
priority: medium
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "invalid lowercase letters"
tags: ["@US2", "@TC-US2-07", "@assumption-A1"]
---

# Lowercase letters are rejected

- **Given** a search for the fixed trip with seats and a valid code with some or all letters in lowercase,
- **When** the search is submitted,
- **Then** the result shows the rejection message echoing the input.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
