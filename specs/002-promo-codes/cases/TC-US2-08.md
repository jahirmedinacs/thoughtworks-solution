---
id: TC-US2-08
story: US2
rules: R1, R6
assumptions: [A2]
priority: low
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "invalid surrounding whitespace"
tags: ["@US2", "@TC-US2-08", "@assumption-A2"]
---

# Surrounding whitespace is rejected

- **Given** a search for the fixed trip with seats and a valid code with leading or trailing spaces, or only spaces,
- **When** the search is submitted,
- **Then** the result shows the rejection message, compared after collapsing whitespace.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
