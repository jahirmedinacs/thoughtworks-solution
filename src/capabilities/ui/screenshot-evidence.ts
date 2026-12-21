/**
 * Playwright screenshot EvidenceRecorder (specs/102-e2e-wiring T206, D14, D21 Engine).
 *
 * Writes full-page JPEGs under:
 *   reports/evidence/<case-id>/<variant>/<project>/attempt-<n>/<NN>-<step>.jpg
 * and attaches each screenshot to the currently open Playwright step via `step.attach(...)`,
 * which both Playwright HTML and allure-playwright capture at step level (1 attachment per step).
 */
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

const primaryCaseId = (tags: readonly string[]): string => {
  const first = tags.find((t) => /^@?TC-/.test(t));
  return first ? first.replace(/^@/, '') : 'uncategorized';
};

export class ScreenshotEvidenceRecorder implements EvidenceRecorder {
  private readonly page: Page;
  private readonly dir: string;
  private readonly executeStep: StepExecutor;
  private counter = 0;

  constructor(page: Page, testInfo: TestInfo, executeStep: StepExecutor) {
    this.page = page;
    this.executeStep = executeStep;
    const caseId = primaryCaseId(testInfo.tags);
    const variant = slug(testInfo.titlePath.slice(1).join(' '));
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

  private async capture(title: string, stepTarget: StepAttachmentTarget): Promise<void> {
    if (this.page.isClosed()) return;
    this.counter += 1;
    const prefix = String(this.counter).padStart(2, '0');
    const fileName = `${prefix}-${slug(title, 48)}.jpg`;
    const filePath = join(this.dir, fileName);
    try {
      mkdirSync(this.dir, { recursive: true });
      await this.page.screenshot({ path: filePath, type: 'jpeg', quality: 75, fullPage: true });
      await stepTarget.attach(fileName, { path: filePath, contentType: 'image/jpeg' });
    } catch {
      // Never mask the original step failure if the page closed mid-action.
    }
  }
}
