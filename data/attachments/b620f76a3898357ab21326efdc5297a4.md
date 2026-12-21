# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/home-navigation.spec.ts >> US3 · logo sits top left and goes home >> from the results, impossible schedule
- Location: tests/e2e/home-navigation.spec.ts:40:5

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Page snapshot

```yaml
- generic [active] [ref=f2e1]:
  - heading [level=1] [ref=f2e2]:
    - link "MarsAir" [ref=f2e3] [cursor=pointer]:
      - /url: ""
  - generic [ref=f2e5]:
    - heading "Welcome to MarsAir!" [level=2] [ref=f2e6]
    - generic [ref=f2e7]:
      - heading "Book a ticket to the red planet now!" [level=3] [ref=f2e8]
      - generic [ref=f2e9]:
        - term [ref=f2e10]: Departing
        - definition [ref=f2e11]:
          - combobox "Departing" [ref=f2e12]:
            - option "Select..." [selected]
            - option "July"
            - option "December"
            - option "July (next year)"
            - option "December (next year)"
            - option "July (two years from now)"
            - option "December (two years from now)"
      - generic [ref=f2e13]:
        - term [ref=f2e14]: Returning
        - definition [ref=f2e15]:
          - combobox "Returning" [ref=f2e16]:
            - option "Select..." [selected]
            - option "July"
            - option "December"
            - option "July (next year)"
            - option "December (next year)"
            - option "July (two years from now)"
            - option "December (two years from now)"
      - generic [ref=f2e17]:
        - term [ref=f2e18]: Promotional Code
        - definition [ref=f2e19]:
          - textbox "Promotional Code" [ref=f2e20]
      - generic [ref=f2e21]:
        - term
        - definition [ref=f2e22]:
          - button "Search" [ref=f2e23]
  - list [ref=f2e25]:
    - listitem [ref=f2e26]:
      - link "Report an issue" [ref=f2e27] [cursor=pointer]:
        - /url: /JahirMedina/report
    - listitem [ref=f2e28]:
      - link "Problem definition" [ref=f2e29] [cursor=pointer]:
        - /url: /mission.html
    - listitem [ref=f2e30]:
      - link "Privacy Policy" [ref=f2e31] [cursor=pointer]:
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
  20 |         expect(isFullyInViewport(seen.bookLink, seen.viewport)).toBe(true);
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
> 43 |       expect.soft(isInTopLeftQuarter(seen.logo, seen.viewport)).toBe(true);
     |                                                                 ^ Error: expect(received).toBe(expected) // Object.is equality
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