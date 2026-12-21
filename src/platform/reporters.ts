/**
 * Reporter composer (specs/102-e2e-wiring T210, D2, D14, D21 Engine).
 *
 * Writes all generated outputs under reports/:
 * - allure-results (Allure 3 input, step-level JPEG attachments)
 * - results.json (machine input for traceability and overview)
 * - blob-report (sharded Playwright HTML merge input)
 * - html-report (engineer detail report)
 */
import type { ReporterDescription } from '@playwright/test';

export function buildReporters(): ReporterDescription[] {
  return [
    ['list'],
    ['html', { outputFolder: 'reports/html-report', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
    ['blob', { outputDir: 'reports/blob-report' }],
    ['allure-playwright', { resultsDir: 'reports/allure-results', detail: true, suiteTitle: true }],
  ];
}
