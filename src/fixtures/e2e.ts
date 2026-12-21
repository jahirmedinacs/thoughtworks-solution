/**
 * MarsAir composition root (specs/102-e2e-wiring T209 & T212):
 * extends the engine's `test` and `runContext` from base.ts, instantiates concrete UI
 * capabilities, flows and queries, and passes MarsAir's `KNOWN_DEFECTS` registry into the
 * engine's `knownDefects` option.
 */
import { ReportIssuePage } from '@capabilities/ui/report-issue-page';
import { ResultsPage } from '@capabilities/ui/results-page';
import { SearchPage } from '@capabilities/ui/search-page';
import { SiteHeader } from '@capabilities/ui/site-header';
import { KNOWN_DEFECTS } from '@data/known-defects';
import { todayFrom, type Today } from '@domain/schedule';
import { NavigationFlow } from '@flows/navigation-flow';
import { SearchFlow } from '@flows/search-flow';
import { LayoutQuery } from '@queries/layout-query';
import { LocationQuery } from '@queries/location-query';
import { SearchFormQuery } from '@queries/search-form-query';
import { SearchOutcomeQuery } from '@queries/search-outcome-query';
import {
  test as engineTest,
  expect,
  runContext as engineRunContext,
  type RunContext as EngineRunContext,
} from './base.ts';
import type { E2EFixtures } from './contracts.ts';

/** The engine's run context plus MarsAir's month model, which the schedule oracle judges dates against. */
export type RunContext = EngineRunContext & { readonly today: Today };
export const runContext: RunContext = { ...engineRunContext, today: todayFrom(engineRunContext.todayIso) };

export const test = engineTest.extend<E2EFixtures>({
  knownDefects: async ({}, use) => {
    await use(KNOWN_DEFECTS);
  },

  search: async ({ page, evidence }, use) => {
    const header = new SiteHeader(page);
    const searchPage = new SearchPage(page, runContext.baseUrl, header);
    await use(new SearchFlow(searchPage, evidence));
  },

  navigation: async ({ page, evidence }, use) => {
    const header = new SiteHeader(page);
    const searchPage = new SearchPage(page, runContext.baseUrl, header);
    const reportPage = new ReportIssuePage(page);
    await use(new NavigationFlow(searchPage, reportPage, evidence));
  },

  form: async ({ page }, use) => {
    const header = new SiteHeader(page);
    const searchPage = new SearchPage(page, runContext.baseUrl, header);
    await use(new SearchFormQuery(searchPage));
  },

  outcome: async ({ page }, use) => {
    await use(new SearchOutcomeQuery(new ResultsPage(page)));
  },

  layout: async ({ page }, use) => {
    await use(new LayoutQuery(new SiteHeader(page)));
  },

  location: async ({ page }, use) => {
    const header = new SiteHeader(page);
    const searchPage = new SearchPage(page, runContext.baseUrl, header);
    await use(new LocationQuery(searchPage));
  },
});

export { expect };
