/**
 * What the e2e specs may ask for. The scaffold implements these with page objects
 * (capabilities), flows and queries; the specs depend only on these shapes.
 */
import type { SitePage } from '@data/site-pages';
import type { Box, Viewport } from '@domain/geometry';
import type { SearchOutcome } from '@domain/search-outcome';
import type { TripSelection } from '@domain/trip';

/** Commands. Each search starts from the home page, so tests never depend on where the last step left them. */
export interface SearchFlow {
  forTrip(trip: TripSelection, options?: { readonly promoCode?: string }): Promise<void>;
}

export interface NavigationFlow {
  open(page: SitePage): Promise<void>;
  clickBookLink(): Promise<void>;
  clickLogo(): Promise<void>;
}

/** Queries: read-only, return domain values. */
export interface SearchFormQuery {
  /** Accessible names of the form's fields, in page order. */
  fieldNames(): Promise<string[]>;
  departureOptions(): Promise<string[]>;
  returnOptions(): Promise<string[]>;
}

export interface SearchOutcomeQuery {
  read(): Promise<SearchOutcome>;
}

export type LayoutSnapshot = {
  readonly viewport: Viewport;
  readonly bookLink: Box | null;
  readonly logo: Box | null;
  readonly reportLink: Box | null;
};

export interface LayoutQuery {
  read(): Promise<LayoutSnapshot>;
}

export interface LocationQuery {
  /** C3: true when the page is the search form at the candidate's base path. */
  isHome(): Promise<boolean>;
}

export type E2EFixtures = {
  search: SearchFlow;
  navigation: NavigationFlow;
  form: SearchFormQuery;
  outcome: SearchOutcomeQuery;
  layout: LayoutQuery;
  location: LocationQuery;
};
