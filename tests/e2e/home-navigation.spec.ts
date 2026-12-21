/**
 * Story 3: link to the home page, judged against our interpretation
 * (specs/003-home-navigation/interpretation.md). Every check runs on every page in the
 * site page set (C2). The report page is opened, never submitted.
 */
import { test, expect } from '@fixtures/e2e';
import { isFullyInViewport, isInTopLeftQuarter, overlaps } from '@domain/geometry';
import { SITE_PAGES, VIEWPORTS } from '@data/site-pages';

for (const viewport of VIEWPORTS) {
  test.describe(`US3 · book link is prominent · ${viewport.name}`, {
    tag: ['@US3', '@TC-US3-01', '@assumption-C1', '@assumption-C2'],
  }, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const page of SITE_PAGES) {
      test(`on the ${page.name}`, async ({ navigation, layout }) => {
        await navigation.open(page);
        const seen = await layout.read();
        expect(isFullyInViewport(seen.bookLink, seen.viewport)).toBe(true);
      });
    }
  });
}

test.describe('US3 · book link goes home', { tag: ['@US3', '@TC-US3-02', '@assumption-C2', '@assumption-C3'] }, () => {
  for (const page of SITE_PAGES) {
    test(`from the ${page.name}`, async ({ navigation, location }) => {
      await navigation.open(page);
      await navigation.clickBookLink();
      expect(await location.isHome()).toBe(true);
    });
  }
});

test.describe('US3 · logo sits top left and goes home', {
  tag: ['@US3', '@TC-US3-03', '@assumption-C2', '@assumption-C3', '@assumption-C4'],
}, () => {
  for (const page of SITE_PAGES) {
    test(`from the ${page.name}`, async ({ navigation, layout, location }) => {
      await navigation.open(page);
      const seen = await layout.read();
      expect.soft(isInTopLeftQuarter(seen.logo, seen.viewport)).toBe(true);
      await navigation.clickLogo();
      expect(await location.isHome()).toBe(true);
    });
  }
});

test.describe('US3 · logo and report link do not overlap', { tag: ['@US3', '@TC-US3-04'] }, () => {
  for (const page of SITE_PAGES) {
    test(`on the ${page.name}`, async ({ navigation, layout }) => {
      await navigation.open(page);
      const seen = await layout.read();
      expect(seen.logo).not.toBeNull();
      expect(seen.reportLink).not.toBeNull();
      expect(overlaps(seen.logo, seen.reportLink)).toBe(false);
    });
  }
});
