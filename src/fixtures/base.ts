/**
 * Engine composition root (D21): what every target app's suite shares, and nothing app-specific.
 *
 * A target app's fixtures file extends `test` and `runContext` from here and never creates `test`
 * from @playwright/test itself, so the engine's fixtures always apply. Arriving with their tasks:
 * the `evidence` fixture (102 T209) and the `knownDefects` option with its automatic fixture (102 T212).
 */
import { test, expect } from '@playwright/test';
import { runSettings } from '@platform/config';

/** Per-run values any spec may need at collection time, before a fixture exists. */
export type RunContext = typeof runSettings;
export const runContext: RunContext = runSettings;

export { test, expect };
