/** Read-only query checking whether the current page is the MarsAir home page (T208, C3). */
import type { SearchPageCapability } from '@capabilities/ui/search-page';

export class LocationQuery {
  private readonly searchPage: SearchPageCapability;

  constructor(searchPage: SearchPageCapability) {
    this.searchPage = searchPage;
  }

  async isHome(): Promise<boolean> {
    return this.searchPage.isHome();
  }
}
