/**
 * MarsAir search (home) page capability (specs/102-e2e-wiring T206, exploration.md #1-#2).
 *
 * Role-based locators only. Strips the trailing slash when opening home because the live server
 * returns HTTP 200 on `/JahirMedina` and HTTP 404 on `/JahirMedina/` (exploration.md #2).
 */
import type { Locator, Page } from '@playwright/test';
import { normalizeText } from '@domain/text';
import type { SiteHeaderCapability } from './site-header.ts';

export interface SearchPageCapability {
  readonly header: SiteHeaderCapability;
  openHome(): Promise<void>;
  selectDeparting(label: string): Promise<void>;
  selectReturning(label: string): Promise<void>;
  fillPromoCode(code: string): Promise<void>;
  submit(): Promise<void>;
  readFieldNames(): Promise<string[]>;
  readDepartureOptions(): Promise<string[]>;
  readReturnOptions(): Promise<string[]>;
  isHome(): Promise<boolean>;
}

export class SearchPage implements SearchPageCapability {
  readonly header: SiteHeaderCapability;
  private readonly page: Page;
  private readonly homeUrl: string;
  private readonly homePath: string;

  constructor(page: Page, baseUrl: string, header: SiteHeaderCapability) {
    this.page = page;
    this.header = header;
    this.homeUrl = baseUrl.replace(/\/+$/, '');
    this.homePath = new URL(this.homeUrl).pathname;
  }

  private get departing(): Locator {
    return this.page.getByRole('combobox', { name: /depart/i });
  }

  private get returning(): Locator {
    return this.page.getByRole('combobox', { name: /return/i });
  }

  private get promoCode(): Locator {
    return this.page.getByRole('textbox', { name: /promo/i });
  }

  private get searchButton(): Locator {
    return this.page.getByRole('button', { name: /search/i });
  }

  async openHome(): Promise<void> {
    await this.page.goto(this.homeUrl, { waitUntil: 'domcontentloaded' });
    await this.searchButton.waitFor({ state: 'visible' });
  }

  async selectDeparting(label: string): Promise<void> {
    await this.departing.selectOption({ label });
  }

  async selectReturning(label: string): Promise<void> {
    await this.returning.selectOption({ label });
  }

  async fillPromoCode(code: string): Promise<void> {
    await this.promoCode.fill(code);
  }

  async submit(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded'),
      this.searchButton.click(),
    ]);
    await this.page.getByRole('heading', { name: 'Search Results', level: 2 }).waitFor({ state: 'visible' });
  }

  async readFieldNames(): Promise<string[]> {
    const names: string[] = [];
    const checks: ReadonlyArray<readonly [Locator, string]> = [
      [this.departing, 'Departing'],
      [this.returning, 'Returning'],
      [this.promoCode, 'Promotional Code'],
    ];
    for (const [locator, label] of checks) {
      if ((await locator.count()) > 0 && (await locator.first().isVisible())) {
        names.push(label);
      }
    }
    return names;
  }

  async readDepartureOptions(): Promise<string[]> {
    const raw = await this.departing.getByRole('option').allInnerTexts();
    return raw.map(normalizeText);
  }

  async readReturnOptions(): Promise<string[]> {
    const raw = await this.returning.getByRole('option').allInnerTexts();
    return raw.map(normalizeText);
  }

  async isHome(): Promise<boolean> {
    const currentPath = new URL(this.page.url()).pathname.replace(/\/+$/, '');
    if (currentPath !== this.homePath) return false;
    const [hasDep, hasRet, hasSubmit] = await Promise.all([
      this.departing.isVisible(),
      this.returning.isVisible(),
      this.searchButton.isVisible(),
    ]);
    return hasDep && hasRet && hasSubmit;
  }
}
