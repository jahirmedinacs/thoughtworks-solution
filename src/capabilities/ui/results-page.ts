/**
 * MarsAir search results page capability (specs/102-e2e-wiring T206, exploration.md #3-#4).
 *
 * Reads only the results area message paragraphs via role locators (filtering out the Back link
 * paragraph) and normalises whitespace (FR-205).
 */
import type { Page } from '@playwright/test';
import type { SearchOutcome } from '@domain/search-outcome';
import { normalizeText } from '@domain/text';

export interface ResultsPageCapability {
  readOutcome(): Promise<SearchOutcome>;
}

export class ResultsPage implements ResultsPageCapability {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async readOutcome(): Promise<SearchOutcome> {
    await this.page.getByRole('heading', { name: 'Search Results', level: 2 }).waitFor({ state: 'visible' });
    const messageParagraphs = this.page
      .getByRole('paragraph')
      .filter({ hasNot: this.page.getByRole('link', { name: /back/i }) });
    const texts = await messageParagraphs.allInnerTexts();
    return { text: normalizeText(texts.join(' ')) };
  }
}
