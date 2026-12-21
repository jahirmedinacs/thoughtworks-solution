/**
 * Known-defect vocabulary (D13, D21 Engine): the names shared by the fixture that marks a
 * test (src/fixtures/base.ts), the Allure adapter (src/platform/allure-known-defects.ts) and
 * the Allure rule builder (src/platform/allure-known-issues.ts, loaded by allurerc.mjs), so no
 * name is written twice. Plain Node loads this file through allurerc.mjs, which is why it must
 * import nothing (the core layer's rule, checked by check:arch).
 */

/** Severity on Allure's scale; a target app maps its tracker's own scale to it. */
export type DefectSeverity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

/**
 * Test annotations that carry a known defect to every reporter. The bug ID itself travels in
 * Playwright's own `fail` annotation, which `testInfo.fail(true, bugId)` adds.
 */
export const DEFECT_ANNOTATION = {
  /** `<bug ID>: <summary>`, or the bug ID alone. */
  issue: 'issue',
  severity: 'severity',
  /** Absolute address of the bug in its tracker. */
  url: 'issue-url',
} as const;

/** Allure labels and tag set on a known defect's result; allure-known-issues.ts reads them back. */
export const DEFECT_LABEL = {
  id: 'knownDefect',
  title: 'knownDefectTitle',
  tag: 'known-defect',
} as const;
