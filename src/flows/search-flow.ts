/**
 * Search flow (specs/102-e2e-wiring T207, Command side — never asserts).
 *
 * Starts from the home page every time (FR-204, C3), selects both dropdown labels,
 * enters an optional promotional code and submits. Every action is a `@step`.
 */
import type { SearchPageCapability } from '@capabilities/ui/search-page';
import type { EvidenceRecorder } from '@core/evidence';
import { step, type HasEvidence } from '@core/step';
import type { TripSelection } from '@domain/trip';

export class SearchFlow implements HasEvidence {
  readonly evidence: EvidenceRecorder;
  private readonly searchPage: SearchPageCapability;

  constructor(searchPage: SearchPageCapability, evidence: EvidenceRecorder) {
    this.searchPage = searchPage;
    this.evidence = evidence;
  }

  @step((trip: TripSelection, options?: { readonly promoCode?: string }) =>
    options?.promoCode !== undefined
      ? `Search ${trip.departing} -> ${trip.returning} (promo: ${JSON.stringify(options.promoCode)})`
      : `Search ${trip.departing} -> ${trip.returning}`,
  )
  async forTrip(trip: TripSelection, options?: { readonly promoCode?: string }): Promise<void> {
    await this.searchPage.openHome();
    await this.searchPage.selectDeparting(trip.departing);
    await this.searchPage.selectReturning(trip.returning);
    if (options?.promoCode !== undefined && options.promoCode !== '') {
      await this.searchPage.fillPromoCode(options.promoCode);
    }
    await this.searchPage.submit();
  }
}
