/** Read-only query over the search form (specs/102-e2e-wiring T208, CQS). */
import type { SearchPageCapability } from '@capabilities/ui/search-page';

export class SearchFormQuery {
  private readonly searchPage: SearchPageCapability;

  constructor(searchPage: SearchPageCapability) {
    this.searchPage = searchPage;
  }

  async fieldNames(): Promise<string[]> {
    return this.searchPage.readFieldNames();
  }

  async departureOptions(): Promise<string[]> {
    return this.searchPage.readDepartureOptions();
  }

  async returnOptions(): Promise<string[]> {
    return this.searchPage.readReturnOptions();
  }
}
