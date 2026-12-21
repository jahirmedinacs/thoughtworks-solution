/**
 * Known defects registry for MarsAir (specs/102-e2e-wiring T212, D13, D21 Target app).
 *
 * Imports nothing from src/fixtures/ (data layer may import only domain). TypeScript checks
 * structural assignability against `KnownDefects` where src/fixtures/e2e.ts passes this
 * registry to the engine's `knownDefects` option, so every entry requires a `bugId`.
 *
 * Exactly two key forms (D13, keys), matched in this order:
 *   - `<case ID> › <test title>`, e.g. 'TC-US2-01 › promo "JJ5-OPQ-320"': one row of a case;
 *   - `<case ID>`, e.g. 'TC-US3-01': every test of the case, when all of them fail.
 * The case ID is the test's primary one (its first TC- tag). A bare title is not a key:
 * titles repeat across cases. Limit: two tests of one case with the same title (TC-US3-01 has
 * one per viewport) share a row key.
 * One defect object can be shared by many keys, so a bug's ID and summary are written once.
 * Populate entries ONLY after a human logs the bug in MarsAir's "Report an issue" tracker.
 */
export type MarsAirDefect = {
  readonly bugId: string;
  readonly summary: string;
};

export const KNOWN_DEFECTS: Readonly<Record<string, MarsAirDefect>> = {};
