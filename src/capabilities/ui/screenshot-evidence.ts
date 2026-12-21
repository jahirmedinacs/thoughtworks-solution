/**
 * Playwright screenshot EvidenceRecorder (specs/102-e2e-wiring T206, D14, D21 Engine).
 *
 * Writes full-page JPEGs under:
 *   reports/evidence/<case-id>/<variant>/<project>/attempt-<n>/<NN>-<step>.jpg
 * and attaches each screenshot to the currently open Playwright step via `step.attach(...)`,
 * which both Playwright HTML and allure-playwright capture at step level (1 attachment per step).
 *
 * `<variant>` is the title-path slug cut at 60 characters, then `-` and the first 8 hex characters
 * of the SHA-1 of the uncut title path, so data-driven rows with long, similar titles never share
 * a folder. A screenshot that cannot be taken adds an `evidence-missing` test annotation (D14).
 */
import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Page, TestInfo } from '@playwright/test';
import type { EvidenceRecorder, StepAttachmentTarget } from '@core/evidence';

export type StepExecutor = <T>(title: string, body: (step: StepAttachmentTarget) => Promise<T>) => Promise<T>;

const slug = (value: string, maxLen = 80): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen) || 'step';

/** One rule for every test: a readable prefix plus a short hash of the full title path. */
const variantOf = (titlePath: string): string =>
  `${slug(titlePath, 60)}-${createHash('sha1').update(titlePath).digest('hex').slice(0, 8)}`;

const primaryCaseId = (tags: readonly string[]): string => {
  const first = tags.find((t) => /^@?TC-/.test(t));
  return first ? first.replace(/^@/, '') : 'uncategorized';
};

export class ScreenshotEvidenceRecorder implements EvidenceRecorder {
  private readonly page: Page;
  private readonly testInfo: TestInfo;
  private readonly dir: string;
  private readonly executeStep: StepExecutor;
  private counter = 0;

  constructor(page: Page, testInfo: TestInfo, executeStep: StepExecutor) {
    this.page = page;
    this.testInfo = testInfo;
    this.executeStep = executeStep;
    const caseId = primaryCaseId(testInfo.tags);
    const variant = variantOf(testInfo.titlePath.slice(1).join(' '));
    const project = slug(testInfo.project.name);
    const attempt = `attempt-${testInfo.retry + 1}`;
    this.dir = join('reports', 'evidence', caseId, variant, project, attempt);
  }

  async runStep<T>(title: string, action: () => Promise<T>): Promise<T> {
    return this.executeStep(title, async (stepTarget) => {
      try {
        return await action();
      } finally {
        await this.capture(title, stepTarget);
      }
    });
  }

  /**
   * Runs in `finally`, so it never throws: an error here would replace the step's own error.
   * A screenshot that cannot be taken leaves an `evidence-missing` annotation instead (principle VI).
   */
  private async capture(title: string, stepTarget: StepAttachmentTarget): Promise<void> {
    if (this.page.isClosed()) {
      this.recordMissing(title, 'page closed');
      return;
    }
    this.counter += 1;
    const prefix = String(this.counter).padStart(2, '0');
    const fileName = `${prefix}-${slug(title, 48)}.jpg`;
    const filePath = join(this.dir, fileName);
    try {
      mkdirSync(this.dir, { recursive: true });
      await this.page.screenshot({ path: filePath, type: 'jpeg', quality: 75, fullPage: true });
      await stepTarget.attach(fileName, { path: filePath, contentType: 'image/jpeg' });
    } catch (error) {
      this.recordMissing(title, error instanceof Error ? error.message.split('\n')[0] ?? error.name : String(error));
    }
  }

  private recordMissing(title: string, reason: string): void {
    this.testInfo.annotations.push({ type: 'evidence-missing', description: `${title}: ${reason}` });
  }
}
