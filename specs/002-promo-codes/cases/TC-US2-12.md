---
id: TC-US2-12
story: US2
rules: R1, R6
assumptions: [A1]
priority: low
status: active
traced_by: "tests/e2e/promo-codes.spec.ts"
dataset: "invalid non-ASCII letters"
tags: ["@US2", "@TC-US2-12", "@assumption-A1"]
---

# Non-ASCII and look-alike letters are rejected

- **Given** a search for the fixed trip with seats and a code with an accented letter or a Greek or Cyrillic look-alike,
- **When** the search is submitted,
- **Then** the result shows the rejection message echoing the input.

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
