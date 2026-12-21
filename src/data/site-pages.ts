import type { TripSelection } from '@domain/trip';
import { ALWAYS_IMPOSSIBLE_TRIP, ALWAYS_SEARCHABLE_TRIP, PROMO_TRIP } from './trips.ts';

/** How a navigation flow reaches a page. The report page is only opened, never submitted. */
export type Visit =
  | { readonly kind: 'home' }
  | { readonly kind: 'search'; readonly trip: TripSelection; readonly promoCode?: string }
  | { readonly kind: 'report-issue' };

export type SitePage = { readonly name: string; readonly visit: Visit };

export const HOME_PAGE: SitePage = { name: 'search page', visit: { kind: 'home' } };

/** C2: "anywhere on the site" means these pages. The problem-definition page is exercise documentation, not the site. */
export const SITE_PAGES: readonly SitePage[] = [
  HOME_PAGE,
  { name: 'results, searchable trip', visit: { kind: 'search', trip: ALWAYS_SEARCHABLE_TRIP } },
  { name: 'results, impossible schedule', visit: { kind: 'search', trip: ALWAYS_IMPOSSIBLE_TRIP } },
  { name: 'results, with promotional code', visit: { kind: 'search', trip: PROMO_TRIP, promoCode: 'AF3-FJK-418' } },
  { name: 'report an issue page', visit: { kind: 'report-issue' } },
];

/** C1: "prominent" is checked at a common desktop size and a common phone size. */
export const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 720 },
  { name: 'mobile', width: 390, height: 844 },
] as const;
