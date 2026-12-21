/**
 * Site header / global navigation component (specs/102-e2e-wiring T206, exploration.md #5-#7).
 * Composed into page objects — no BasePage inheritance.
 */
import type { Locator, Page } from '@playwright/test';
import type { Box, Viewport } from '@domain/geometry';

export interface SiteHeaderCapability {
  clickLogo(): Promise<void>;
  clickBookLink(): Promise<void>;
  readLayout(): Promise<{
    readonly viewport: Viewport;
    readonly bookLink: Box | null;
    readonly logo: Box | null;
    readonly reportLink: Box | null;
  }>;
}

const SHORT_CLICK_TIMEOUT_MS = 3_000;

export class SiteHeader implements SiteHeaderCapability {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  private get logo(): Locator {
    return this.page.getByRole('link', { name: 'MarsAir' });
  }

  private get bookLink(): Locator {
    return this.page.getByRole('link', { name: /book a ticket to the red planet now/i });
  }

  private get reportLink(): Locator {
    return this.page.getByRole('link', { name: /report an issue/i });
  }

  async clickLogo(): Promise<void> {
    await this.logo.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async clickBookLink(): Promise<void> {
    await this.bookLink.click({ timeout: SHORT_CLICK_TIMEOUT_MS });
    await this.page.waitForLoadState('domcontentloaded');
  }

  async readLayout(): Promise<{
    readonly viewport: Viewport;
    readonly bookLink: Box | null;
    readonly logo: Box | null;
    readonly reportLink: Box | null;
  }> {
    // FR-206: boxes are measured relative to the viewport with the page scrolled to the top.
    await this.page.evaluate(() => window.scrollTo(0, 0));
    const vp = this.page.viewportSize() ?? { width: 1280, height: 720 };
    const [bookBox, logoBox, reportBox] = await Promise.all([
      this.boxOf(this.bookLink),
      this.boxOf(this.logo),
      this.boxOf(this.reportLink),
    ]);
    return {
      viewport: { width: vp.width, height: vp.height },
      bookLink: bookBox,
      logo: logoBox,
      reportLink: reportBox,
    };
  }

  private async boxOf(locator: Locator): Promise<Box | null> {
    if ((await locator.count()) === 0) return null;
    const raw = await locator.first().boundingBox();
    return raw ? { x: raw.x, y: raw.y, width: raw.width, height: raw.height } : null;
  }
}
