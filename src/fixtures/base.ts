/**
 * Engine composition root (D21, specs/102-e2e-wiring T209 & T212):
 * what every target app's suite shares, and nothing app-specific.
 *
 * - Regular fixture `evidence`: instantiated only when a test asks for a flow; API fixture
 *   sets override it with `NullEvidenceRecorder` so API tests never open a browser page (D14).
 * - Option `knownDefects` + automatic fixture `applyKnownDefects`: marks tests matching a
 *   logged bug ID as expected failures (`testInfo.fail(true, bugId)`) with an `issue`
 *   annotation, plus the bug's severity and address when the registry gives them, without
 *   importing any target-app data here (D13, D21). The annotations reach every reporter;
 *   src/platform/allure-known-defects.ts turns them into Allure's known-issue view. A key is
 *   `<case ID> › <test title>` (one row) or `<case ID>` (every test of the case), where the
 *   case ID is the primary one; a bare title is never a key, because titles repeat across cases.
 */
import { test as base, expect } from '@playwright/test';
import { ScreenshotEvidenceRecorder } from '@capabilities/ui/screenshot-evidence';
import type { EvidenceRecorder } from '@core/evidence';
import { DEFECT_ANNOTATION, type DefectSeverity } from '@core/known-defect';
import { runSettings } from '@platform/config';

/** Per-run values any spec may need at collection time, before a fixture exists. */
export type RunContext = typeof runSettings;
export const runContext: RunContext = runSettings;

export type KnownDefectEntry = {
  readonly bugId: string;
  readonly summary?: string;
  readonly severity?: DefectSeverity;
  /** The bug's page in its tracker: absolute, or relative to the run's base URL. */
  readonly url?: string;
};

export type KnownDefects = Readonly<Record<string, KnownDefectEntry>>;

export type EngineFixtures = {
  knownDefects: KnownDefects;
  evidence: EvidenceRecorder;
  applyKnownDefects: void;
};

const primaryCaseId = (tags: readonly string[]): string | undefined => {
  const first = tags.find((t) => /^@?TC-/.test(t));
  return first ? first.replace(/^@/, '') : undefined;
};

export const test = base.extend<EngineFixtures>({
  knownDefects: [{}, { option: true }],

  evidence: async ({ page }, use, testInfo) => {
    const recorder = new ScreenshotEvidenceRecorder(page, testInfo, (title, body) =>
      base.step(title, (stepInfo) => body(stepInfo)),
    );
    await use(recorder);
  },

  applyKnownDefects: [
    async ({ knownDefects, baseURL }, use, testInfo) => {
      const caseId = primaryCaseId(testInfo.tags);
      const entry = caseId ? (knownDefects[`${caseId} › ${testInfo.title}`] ?? knownDefects[caseId]) : undefined;
      if (entry) {
        testInfo.annotations.push({
          type: DEFECT_ANNOTATION.issue,
          description: entry.summary ? `${entry.bugId}: ${entry.summary}` : entry.bugId,
        });
        if (entry.severity) {
          testInfo.annotations.push({ type: DEFECT_ANNOTATION.severity, description: entry.severity });
        }
        if (entry.url) {
          const address = baseURL ? new URL(entry.url, baseURL).href : entry.url;
          testInfo.annotations.push({ type: DEFECT_ANNOTATION.url, description: address });
        }
        testInfo.fail(true, entry.bugId);
      }
      await use();
    },
    { auto: true },
  ],
});

export { expect };
