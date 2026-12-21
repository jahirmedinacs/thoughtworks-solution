/**
 * Known defects registry for MarsAir (specs/102-e2e-wiring T212, D13, D21 Target app).
 *
 * Imports nothing from src/fixtures/ (data layer may import only domain). TypeScript checks
 * structural assignability against `KnownDefects` where src/fixtures/e2e.ts passes this
 * registry to the engine's `knownDefects` option, so every entry requires a `bugId`.
 *
 * Exactly two key forms (D13, keys), matched in this order:
 *   - `<case ID> › <test title>`, e.g. 'TC-US2-01 › promo "JJ5-OPQ-320"': one row of a case;
 *   - `<case ID>`, e.g. 'TC-US3-01': every test of the case, when all of them fail.
 * The case ID is the test's primary one (its first TC- tag). A bare title is not a key:
 * titles repeat across cases. Limit: two tests of one case with the same title (TC-US3-01 has
 * one per viewport) share a row key.
 * One defect object can be shared by many keys, so a bug's ID and summary are written once.
 * Populate entries ONLY after a human logs the bug in MarsAir's "Report an issue" tracker.
 *
 * Each bug also carries its tracker severity and its tracker page, which the reports show (D13).
 * Bug IDs are the tracker's issue numbers (`MARSAIR-<n>` = /JahirMedina/report/<n>), logged 2026-12-21;
 * keys derived from the full every-row run triaged in specs/102-e2e-wiring/exploration.md §10.
 * Bugs 9 (reflected HTML injection) and 10 (trailing-slash 404) have no running test, so no key.
 */
/** The tracker's severities, as logged, on the engine's (Allure's) scale. */
const SEVERITY = { Critical: 'critical', High: 'normal', Low: 'minor' } as const;
type TrackerSeverity = keyof typeof SEVERITY;

export type MarsAirDefect = {
  readonly bugId: string;
  readonly summary: string;
  readonly severity: (typeof SEVERITY)[TrackerSeverity];
  /** The bug's page in the tracker, relative to the base URL. */
  readonly url: string;
};

const bug = (n: number, severity: TrackerSeverity, summary: string): MarsAirDefect => ({
  bugId: `MARSAIR-${n}`,
  summary,
  severity: SEVERITY[severity],
  url: `report/${n}`,
});

const BUG_1 = bug(1, 'Critical', '[US1] Seats message wording differs from the acceptance criterion and is split by the promo message');
const BUG_2 = bug(2, 'Critical', '[US1] Past month "July" is still offered and reported with seats available');
const BUG_3 = bug(3, 'High', '[US2] Valid promo codes whose check digit wraps past 10 are rejected (incl. JJ5-OPQ-320)');
const BUG_4 = bug(4, 'Critical', '[US2] Promo code format is not validated: any characters accepted if the digits line up');
const BUG_5 = bug(5, 'Low', '[US2] Zero-discount codes are accepted and shown as "00% discount!"');
const BUG_6 = bug(6, 'High', '[US3] "Book a ticket to the red planet now!" is not a link on any page');
const BUG_7 = bug(7, 'Low', '[US3] MarsAir logo is clipped 7px above the top of the viewport on every page');
const BUG_8 = bug(8, 'High', '[US4] Return before or in the departure month shows "no more seats" instead of the schedule message');

export const KNOWN_DEFECTS: Readonly<Record<string, MarsAirDefect>> = {
  // TC-US1-02: bug 2 (whole case)
  'TC-US1-02': BUG_2,
  // TC-US1-03: bug 2 (whole case)
  'TC-US1-03': BUG_2,
  // TC-US1-06: bug 2
  'TC-US1-06 › July → December (two years from now)': BUG_2,
  // TC-US1-08: bug 1
  'TC-US1-08 › July → December (two years from now)': BUG_1,
  'TC-US1-08 › the trip with seats': BUG_1,
  'TC-US1-08 › the trip with seats and a valid promotional code': BUG_1,
  // TC-US2-01: bug 3
  'TC-US2-01 › promo "JJ5-OPQ-320"': BUG_3,
  // TC-US2-02: bug 3
  'TC-US2-02 › promo "DX5-JLS-285"': BUG_3,
  'TC-US2-02 › promo "EF1-KMQ-663"': BUG_3,
  'TC-US2-02 › promo "EG2-OJC-495"': BUG_3,
  'TC-US2-02 › promo "FC9-WVA-537"': BUG_3,
  'TC-US2-02 › promo "HB9-ELX-863"': BUG_3,
  'TC-US2-02 › promo "HZ7-BUD-074"': BUG_3,
  'TC-US2-02 › promo "IW4-XST-914"': BUG_3,
  'TC-US2-02 › promo "JH5-CRF-353"': BUG_3,
  'TC-US2-02 › promo "KQ8-PEM-839"': BUG_3,
  'TC-US2-02 › promo "KX8-BUD-693"': BUG_3,
  'TC-US2-02 › promo "LV6-SWD-578"': BUG_3,
  'TC-US2-02 › promo "PI7-QUX-816"': BUG_3,
  'TC-US2-02 › promo "QO3-MOH-913"': BUG_3,
  'TC-US2-02 › promo "RX9-JYN-740"': BUG_3,
  'TC-US2-02 › promo "RZ7-IAN-894"': BUG_3,
  'TC-US2-02 › promo "SK3-TPH-632"': BUG_3,
  'TC-US2-02 › promo "SL4-WMD-778"': BUG_3,
  'TC-US2-02 › promo "SM6-HEO-893"': BUG_3,
  'TC-US2-02 › promo "TE2-ZDM-451"': BUG_3,
  'TC-US2-02 › promo "TO5-AZN-342"': BUG_3,
  'TC-US2-02 › promo "VP3-PMC-654"': BUG_3,
  'TC-US2-02 › promo "XI8-ARA-817"': BUG_3,
  'TC-US2-02 › promo "YH6-ZGV-321"': BUG_3,
  // TC-US2-03: bug 3 (whole case)
  'TC-US2-03': BUG_3,
  // TC-US2-04: bug 3 (whole case)
  'TC-US2-04': BUG_3,
  // TC-US2-06: bug 5 (whole case)
  'TC-US2-06': BUG_5,
  // TC-US2-07: bug 4 (whole case)
  'TC-US2-07': BUG_4,
  // TC-US2-08: bug 4
  'TC-US2-08 › promo "  ED5-IDA-005  "': BUG_4,
  'TC-US2-08 › promo "CB8-AQJ-109 "': BUG_4,
  'TC-US2-08 › promo "FH7-DHU-119 "': BUG_4,
  // TC-US2-09: bug 4
  'TC-US2-09 › promo "DP5_DHW_207"': BUG_4,
  'TC-US2-09 › promo "EK4 FZC 048"': BUG_4,
  'TC-US2-09 › promo "NP1.YFJ.629"': BUG_4,
  'TC-US2-09 › promo "WW3–RXR–159"': BUG_4,
  'TC-US2-09 › promo "XU8/SFS/109"': BUG_4,
  // TC-US2-10: bug 4
  'TC-US2-10 › promo "ED2-YNS-248-AT7-AGM-007"': BUG_4,
  'TC-US2-10 › promo "PV4-UWE-1383"': BUG_4,
  // TC-US2-11: bug 4
  'TC-US2-11 › promo "000-000-000"': BUG_4,
  'TC-US2-11 › promo "2H4-WSK-026"': BUG_4,
  'TC-US2-11 › promo "HU5-Q1H-319"': BUG_4,
  'TC-US2-11 › promo "S#3-PCO-519"': BUG_4,
  // TC-US2-12: bug 4 (whole case)
  'TC-US2-12': BUG_4,
  // TC-US3-01: bug 6 (whole case)
  'TC-US3-01': BUG_6,
  // TC-US3-02: bug 6 (whole case)
  'TC-US3-02': BUG_6,
  // TC-US3-03: bug 7 (whole case)
  'TC-US3-03': BUG_7,
  // TC-US4-03: bug 8 (whole case)
  'TC-US4-03': BUG_8,
  // TC-US4-04: bug 8 (whole case)
  'TC-US4-04': BUG_8,
  // TC-US4-06: bug 8
  'TC-US4-06 › December (next year) → December (next year) with a valid promotional code': BUG_8,
  'TC-US4-06 › December (next year) → December with a valid promotional code': BUG_8,
  'TC-US4-06 › December (next year) → July (next year) with a valid promotional code': BUG_8,
  'TC-US4-06 › December (next year) → July with a valid promotional code': BUG_8,
  'TC-US4-06 › December (two years from now) → December (next year) with a valid promotional code': BUG_8,
  'TC-US4-06 › December (two years from now) → December (two years from now) with a valid promotional code': BUG_8,
  'TC-US4-06 › December (two years from now) → December with a valid promotional code': BUG_8,
  'TC-US4-06 › December (two years from now) → July (next year) with a valid promotional code': BUG_8,
  'TC-US4-06 › December (two years from now) → July (two years from now) with a valid promotional code': BUG_8,
  'TC-US4-06 › December (two years from now) → July with a valid promotional code': BUG_8,
  'TC-US4-06 › December → December with a valid promotional code': BUG_8,
  'TC-US4-06 › December → July with a valid promotional code': BUG_8,
  'TC-US4-06 › July (next year) → December with a valid promotional code': BUG_8,
  'TC-US4-06 › July (next year) → July (next year) with a valid promotional code': BUG_8,
  'TC-US4-06 › July (next year) → July with a valid promotional code': BUG_8,
  'TC-US4-06 › July (two years from now) → December (next year) with a valid promotional code': BUG_8,
  'TC-US4-06 › July (two years from now) → December with a valid promotional code': BUG_8,
  'TC-US4-06 › July (two years from now) → July (next year) with a valid promotional code': BUG_8,
  'TC-US4-06 › July (two years from now) → July (two years from now) with a valid promotional code': BUG_8,
  'TC-US4-06 › July (two years from now) → July with a valid promotional code': BUG_8,
  'TC-US4-06 › July → July with a valid promotional code': BUG_8,
};
