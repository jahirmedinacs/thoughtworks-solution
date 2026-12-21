/**
 * MarsAir "Report an issue" page capability (specs/102-e2e-wiring T206, Constitution Principle X).
 *
 * Open-only by design: exposes no form-fill or submit methods so automation can never submit
 * the shared recruiting host's issue tracker.
 */
import type { Page } from '@playwright/test';

export interface ReportIssuePageCapability {
  open(): Promise<void>;
}

export class ReportIssuePage implements ReportIssuePageCapability {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(): Promise<void> {
    await this.page.goto('report', { waitUntil: 'domcontentloaded' });
    await this.page.getByRole('heading', { name: 'New issue report', level: 2 }).waitFor({ state: 'visible' });
  }
}
