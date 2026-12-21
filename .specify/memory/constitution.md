# MarsAir Test Automation Suite Constitution

These principles govern every change to the suite, by a person or an agent. Rules marked **(gate)** are enforced by a check; a principle a tool can enforce must be enforced by one.

## Core Principles

### I. Expectations belong to the spec
Every expected result comes from a baseline case or a domain oracle, never from what the application currently does. Changing or removing an existing `expect` requires a change to its baseline case in the same change set **(gate: `check:assertions`)**. Healing a test may change how an element is found, never what is expected.

### II. One source of truth per concern
Tool versions live in `mise.toml` and `mise.lock`; the Playwright version in `package-lock.json`; per-run values (`TEST_SEED`, `TEST_TODAY`) only in `src/platform/config.ts`; expectations in `specs/*/cases` and `src/domain`; decisions in the repository. Nothing is configured twice.

### III. Layers depend one way
`tests → fixtures → flows | queries → capabilities → domain | core`, with `data` and `platform` as drawn in `docs/architecture.md`. No layer imports one above it **(gate: `check:arch`)**. Flows act and never assert; queries read and never act. Only `src/fixtures` creates concrete classes.

### IV. Interpret explicitly
Where a story is ambiguous, `interpretation.md` states the reading as a numbered assumption with the question it raises for the stakeholder. Tests that rest on an assumption carry `@assumption-<ID>`, and every test carries its case ID **(gate: `check:trace`)**.

### V. Known defects are marked, never hidden
A test that exposes a logged bug is registered in `src/data/known-defects.ts` with its bug ID from the application's tracker; an automatic fixture marks it as an expected failure. Spec files never call `test.fail()` themselves **(gate: `check:lint`)**. Skipping, deleting or weakening a failing test instead is not allowed.

### VI. Evidence is a screenshot at every step
Each `@step` captures a screenshot, also when the step fails, stored under `reports/evidence/` and registered with Allure at step level. The report job fails when a screenshot on disk is missing from Allure.

### VII. Same everywhere
The same images, network and mise tasks run on laptops and in CI. CI workflows call only mise tasks. Generated files are rebuilt by their task, never edited by hand.

### VIII. Ready for, not built for
Future capabilities get a seam and a placeholder that fails loudly with its plan ID (unwired fixtures, planned tasks, the BrowserStack provider), never a silent stub and never a speculative implementation.

### IX. Keep it simple
No unit-test layer for suite code and no framework the design does not name; strict types, Zod, linters, layer rules and the gates carry correctness. Readable code over clever code.

### X. Respect the shared host
The application under test is a personal recruiting instance. Automation never submits the "Report an issue" form, and scheduled runs keep their volume modest.

## Engineering Rules

- Locators are role-based and private to `src/capabilities`; no raw CSS or XPath, no fixed waits **(gate: `check:lint`)**.
- Inside `src/`, only `src/platform/config.ts` reads `process.env`.
- Relative imports inside a layer carry the `.ts` extension; imports across layers use the path aliases.
- JSON imports declare `with { type: 'json' }`.
- Randomness is always seeded, and the seed is recorded as a test annotation, never in a title.
- No coding agent may author or sign a commit as itself, nor add itself as a co-author (`Co-authored-by` or any similar attribution trailer). Every commit is authored solely by the human repository owner.

## Governance

The constitution outranks every other guideline in the repository, including `AGENTS.md`. An amendment changes this file and adds a row to `docs/decisions.md` in the same change set, with a version bump: major for a removed or redefined principle, minor for a new one, patch for wording.

**Version**: 1.1.0 | **Ratified**: 2026-12-21 | **Last Amended**: 2026-12-21 (commit authorship rule for coding agents, D24)
