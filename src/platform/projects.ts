/**
 * Browser lane and project composer (specs/102-e2e-wiring T211, D3, D4, D21 Engine).
 *
 * - bundled (default): bundled Chromium (and Firefox when running the quick lane);
 * - farm: real Chrome, real Edge and Playwright Firefox over WebSocket (`ws://farm:3000/`);
 * - browserstack: Null Object placeholder (Constitution Principle VIII: ready for, not built for).
 */
import { devices, type PlaywrightTestProject } from '@playwright/test';
import type { RunSettings } from './config.ts';

export function buildProjects(settings: RunSettings): PlaywrightTestProject[] {
  switch (settings.lane) {
    case 'bundled':
      return [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
      ];

    case 'farm':
      return [
        {
          name: 'chrome',
          use: { ...devices['Desktop Chrome'], channel: 'chrome', connectOptions: { wsEndpoint: settings.farmWsUrl } },
        },
        {
          name: 'msedge',
          use: { ...devices['Desktop Edge'], channel: 'msedge', connectOptions: { wsEndpoint: settings.farmWsUrl } },
        },
        {
          name: 'playwright-firefox',
          use: { ...devices['Desktop Firefox'], connectOptions: { wsEndpoint: settings.farmWsUrl } },
        },
      ];

    case 'browserstack':
      throw new Error('BrowserStack provider is a Null Object placeholder (D3, Constitution Principle VIII)');
  }
}
