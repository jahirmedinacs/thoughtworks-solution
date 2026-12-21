/** Read-only query over the search results area (specs/102-e2e-wiring T208, CQS). */
import type { ResultsPageCapability } from '@capabilities/ui/results-page';
import type { SearchOutcome } from '@domain/search-outcome';

export class SearchOutcomeQuery {
  private readonly resultsPage: ResultsPageCapability;

  constructor(resultsPage: ResultsPageCapability) {
    this.resultsPage = resultsPage;
  }

  async read(): Promise<SearchOutcome> {
    return this.resultsPage.readOutcome();
  }
}
