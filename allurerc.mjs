/**
 * Allure 3 configuration (D2, D13 report view, D21 Engine).
 *
 * Loaded by the Allure CLI in plain Node. Categories and known-issue resolutions are derived
 * from the run's own results by src/platform/allure-known-issues.ts, so this file holds only
 * report settings and one call.
 */
import { buildKnownIssues } from './src/platform/allure-known-issues.ts';

const { categories, resolutions } = buildKnownIssues('./reports/allure-results');

export default {
  name: 'MarsAir Test Automation Suite',
  output: './reports/allure-report',
  historyPath: './reports/history.jsonl',
  categories,
  resolutions: {
    knownIssuesPath: './reports/known-issues.json',
    ...resolutions,
  },
};
