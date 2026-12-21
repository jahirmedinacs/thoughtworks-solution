/**
 * Playwright configuration (specs/102-e2e-wiring T210-T211, D14, D16).
 * Importing src/platform/config.ts first fixes TEST_SEED and TEST_TODAY once in the main process.
 */
import { defineConfig } from '@playwright/test';
import { runSettings } from './src/platform/config.ts';
import { buildProjects } from './src/platform/projects.ts';
import { buildReporters } from './src/platform/reporters.ts';

export default defineConfig({
  testDir: 'tests',
  outputDir: 'reports/test-results',
  retries: runSettings.isCi ? 1 : 0, // D16: CI retries once, local runs never
  reporter: buildReporters(),
  use: {
    baseURL: runSettings.baseUrl,
    // D14: evidence comes only from the @step screenshots; Playwright's own capture stays off.
    screenshot: 'off',
    video: 'off',
    trace: 'off',
  },
  projects: buildProjects(runSettings),
});
