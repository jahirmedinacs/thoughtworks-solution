/**
 * Known defects registry for MarsAir (specs/102-e2e-wiring T212, D13, D21 Target app).
 *
 * Imports nothing from src/fixtures/ (data layer may import only domain). TypeScript checks
 * structural assignability against `KnownDefects` where src/fixtures/e2e.ts passes this
 * registry to the engine's `knownDefects` option, so every entry requires a `bugId`.
 *
 * Keys are either a primary case ID (e.g. 'TC-US3-01') or an exact test title.
 * Populate entries ONLY after a human logs the bug in MarsAir's "Report an issue" tracker.
 */
export type MarsAirDefect = {
  readonly bugId: string;
  readonly summary: string;
};

export const KNOWN_DEFECTS: Readonly<Record<string, MarsAirDefect>> = {};
