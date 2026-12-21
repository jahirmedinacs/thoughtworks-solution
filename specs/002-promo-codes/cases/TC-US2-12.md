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

- **Given** a search for the fixed trip with seats and a code with one non-ASCII letter: accented Latin (Á, Ñ, Ü, Ç), Latin Extended-A (Ł), a Greek or Cyrillic look-alike, or a full-width letter,
- **When** the search is submitted,
- **Then** the result shows the rejection message echoing the input.

Every code breaks only this rule and its check digit never wraps, so its result depends on the letter alone. Accepting any of these letters is a defect; accepting some and rejecting others also shows that the field has no consistent rule (A1).

Expected messages come from the oracle in `src/domain/promo-code.ts`; the codes come from `src/data/promo-codes.dataset.json`.
