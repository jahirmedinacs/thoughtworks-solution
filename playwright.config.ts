/**
 * Walking-skeleton config. specs/102-e2e-wiring replaces the single project with the lane composer
 * (T211) and the fixed reporter with the reporter composer (T210), both in src/platform.
 */
import { defineConfig, devices } from '@playwright/test';
import { runSettings } from './src/platform/config.ts'; // fixes TEST_SEED and TEST_TODAY once, before any worker starts

export default defineConfig({
  testDir: 'tests',
  outputDir: 'reports/test-results',
  retries: runSettings.isCi ? 1 : 0, // D16: CI retries once, local runs never
  use: {
    baseURL: runSettings.baseUrl,
    // D14: evidence comes only from the @step screenshots; Playwright's own capture stays off.
    screenshot: 'off',
    video: 'off',
    trace: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
