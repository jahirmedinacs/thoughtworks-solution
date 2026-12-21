/**
 * Navigation flow (specs/102-e2e-wiring T207, Command side — never asserts).
 *
 * Opens any page in the site set (C2) and clicks global navigation links.
 * The report-an-issue page is opened read-only and never submitted (Constitution Principle X).
 */
import type { ReportIssuePageCapability } from '@capabilities/ui/report-issue-page';
import type { SearchPageCapability } from '@capabilities/ui/search-page';
import type { EvidenceRecorder } from '@core/evidence';
import { step, type HasEvidence } from '@core/step';
import type { TripSelection } from '@domain/trip';

export type NavigableVisit =
  | { readonly kind: 'home' }
  | { readonly kind: 'search'; readonly trip: TripSelection; readonly promoCode?: string }
  | { readonly kind: 'report-issue' };

export type NavigablePage = { readonly name: string; readonly visit: NavigableVisit };

export class NavigationFlow implements HasEvidence {
  readonly evidence: EvidenceRecorder;
  private readonly searchPage: SearchPageCapability;
  private readonly reportIssuePage: ReportIssuePageCapability;

  constructor(
    searchPage: SearchPageCapability,
    reportIssuePage: ReportIssuePageCapability,
    evidence: EvidenceRecorder,
  ) {
    this.searchPage = searchPage;
    this.reportIssuePage = reportIssuePage;
    this.evidence = evidence;
  }

  @step((page: NavigablePage) => `Open ${page.name}`)
  async open(page: NavigablePage): Promise<void> {
    switch (page.visit.kind) {
      case 'home':
        await this.searchPage.openHome();
        return;
      case 'report-issue':
        await this.reportIssuePage.open();
        return;
      case 'search':
        await this.searchPage.openHome();
        await this.searchPage.selectDeparting(page.visit.trip.departing);
        await this.searchPage.selectReturning(page.visit.trip.returning);
        if (page.visit.promoCode !== undefined && page.visit.promoCode !== '') {
          await this.searchPage.fillPromoCode(page.visit.promoCode);
        }
        await this.searchPage.submit();
        return;
    }
  }

  @step('Click book-a-ticket link')
  async clickBookLink(): Promise<void> {
    await this.searchPage.header.clickBookLink();
  }

  @step('Click MarsAir logo')
  async clickLogo(): Promise<void> {
    await this.searchPage.header.clickLogo();
  }
}
