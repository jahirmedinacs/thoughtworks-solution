# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/home-navigation.spec.ts >> US3 · book link is prominent · mobile >> on the report an issue page
- Location: tests/e2e/home-navigation.spec.ts:17:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - heading [level=1] [ref=e2]:
    - link "MarsAir" [ref=e3] [cursor=pointer]:
      - /url: /JahirMedina
  - generic [ref=e5]:
    - heading "New issue report" [level=2] [ref=e6]
    - paragraph [ref=e7]:
      - link "View open issues" [ref=e8] [cursor=pointer]:
        - /url: /JahirMedina/issues
    - generic [ref=e9]:
      - generic [ref=e10]:
        - term [ref=e11]: Title
        - definition [ref=e12]:
          - textbox "Title" [ref=e13]
      - generic [ref=e14]:
        - term [ref=e15]: Description
        - definition [ref=e16]:
          - textbox "Description" [ref=e17]
      - generic [ref=e18]:
        - term [ref=e19]: Severity
        - definition [ref=e20]:
          - combobox "Severity" [ref=e21]:
            - option "Select..." [selected]
            - option "Critical"
            - option "High"
            - option "Low"
      - generic [ref=e22]:
        - term
        - definition [ref=e23]:
          - button "Create" [ref=e24]
      - paragraph [ref=e25]:
        - link "Back" [ref=e26] [cursor=pointer]:
          - /url: javascript:window.history.go(-1)
  - list [ref=e28]:
    - listitem [ref=e29]:
      - link "Report an issue" [ref=e30] [cursor=pointer]:
        - /url: ""
    - listitem [ref=e31]:
      - link "Problem definition" [ref=e32] [cursor=pointer]:
        - /url: /mission.html
    - listitem [ref=e33]:
      - link "Privacy Policy" [ref=e34] [cursor=pointer]:
        - /url: https://www.thoughtworks.com/privacy-policy
```

# Test source

```ts
  1  | /**
  2  |  * Story 3: link to the home page, judged against our interpretation
  3  |  * (specs/003-home-navigation/interpretation.md). Every check runs on every page in the
  4  |  * site page set (C2). The report page is opened, never submitted.
  5  |  */
  6  | import { test, expect } from '@fixtures/e2e';
  7  | import { isFullyInViewport, isInTopLeftQuarter, overlaps } from '@domain/geometry';
  8  | import { SITE_PAGES, VIEWPORTS } from '@data/site-pages';
  9  | 
  10 | for (const viewport of VIEWPORTS) {
  11 |   test.describe(`US3 · book link is prominent · ${viewport.name}`, {
  12 |     tag: ['@US3', '@TC-US3-01', '@assumption-C1', '@assumption-C2'],
  13 |   }, () => {
  14 |     test.use({ viewport: { width: viewport.width, height: viewport.height } });
  15 | 
  16 |     for (const page of SITE_PAGES) {
  17 |       test(`on the ${page.name}`, async ({ navigation, layout }) => {
  18 |         await navigation.open(page);
  19 |         const seen = await layout.read();
> 20 |         expect(isFullyInViewport(seen.bookLink, seen.viewport)).toBe(true);
     |                                                                 ^ Error: expect(received).toBe(expected) // Object.is equality
  21 |       });
  22 |     }
  23 |   });
  24 | }
  25 | 
  26 | test.describe('US3 · book link goes home', { tag: ['@US3', '@TC-US3-02', '@assumption-C2', '@assumption-C3'] }, () => {
  27 |   for (const page of SITE_PAGES) {
  28 |     test(`from the ${page.name}`, async ({ navigation, location }) => {
  29 |       await navigation.open(page);
  30 |       await navigation.clickBookLink();
  31 |       expect(await location.isHome()).toBe(true);
  32 |     });
  33 |   }
  34 | });
  35 | 
  36 | test.describe('US3 · logo sits top left and goes home', {
  37 |   tag: ['@US3', '@TC-US3-03', '@assumption-C2', '@assumption-C3', '@assumption-C4'],
  38 | }, () => {
  39 |   for (const page of SITE_PAGES) {
  40 |     test(`from the ${page.name}`, async ({ navigation, layout, location }) => {
  41 |       await navigation.open(page);
  42 |       const seen = await layout.read();
  43 |       expect.soft(isInTopLeftQuarter(seen.logo, seen.viewport)).toBe(true);
  44 |       await navigation.clickLogo();
  45 |       expect(await location.isHome()).toBe(true);
  46 |     });
  47 |   }
  48 | });
  49 | 
  50 | test.describe('US3 · logo and report link do not overlap', { tag: ['@US3', '@TC-US3-04'] }, () => {
  51 |   for (const page of SITE_PAGES) {
  52 |     test(`on the ${page.name}`, async ({ navigation, layout }) => {
  53 |       await navigation.open(page);
  54 |       const seen = await layout.read();
  55 |       expect(seen.logo).not.toBeNull();
  56 |       expect(seen.reportLink).not.toBeNull();
  57 |       expect(overlaps(seen.logo, seen.reportLink)).toBe(false);
  58 |     });
  59 |   }
  60 | });
  61 | 
```