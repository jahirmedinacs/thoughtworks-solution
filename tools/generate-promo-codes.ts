/**
 * Generates src/data/promo-codes.dataset.json from OUR interpretation of Story 2
 * (specs/002-promo-codes/interpretation.md).
 *
 * - Deterministic: a fixed seed, so the same generator always writes the same file.
 * - Single defect: every invalid code breaks exactly one rule, so a failing test points at one rule.
 *   Its three digits also add up to 9 or less, so the check digit never wraps: whether the
 *   application handles wraparound (TC-US2-03) can never decide an invalid code's result.
 * - Self-check: each code is built by intent here and re-judged by the domain oracle;
 *   any disagreement (or a duplicate input) aborts generation. Two independent
 *   formulations of the rule must agree before a single test runs.
 *
 * Run: mise run data:promo   (node tools/generate-promo-codes.ts)
 */
import { writeFileSync } from 'node:fs';
import { checkDigit, evaluatePromo, expectedPromoMessage, type RejectReason } from '../src/domain/promo-code.ts';
import { mulberry32 } from '../src/data/random.ts';

const SEED = 20261221;
const OUTPUT = new URL('../src/data/promo-codes.dataset.json', import.meta.url);
const rand = mulberry32(SEED);

// ---------- building blocks ----------
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const int = (min: number, max: number): number => min + Math.floor(rand() * (max - min + 1));
const letters = (n: number): string => Array.from({ length: n }, () => UPPER.charAt(int(0, 25))).join('');
const digit = (): number => int(0, 9);

type Parts = { a: string; d: number; b: string; r1: number; r2: number; c: number };
const join = (p: Parts): string => `${p.a}${p.d}-${p.b}-${p.r1}${p.r2}${p.c}`;

/** A code that is valid by R1-R4 for discount digit d, its digit sum kept within [minDigitSum, maxDigitSum]. */
const validParts = (d: number, minDigitSum = 0, maxDigitSum = 27): Parts => {
  for (;;) {
    const r1 = digit();
    const r2 = digit();
    const sum = d + r1 + r2;
    if (sum >= minDigitSum && sum <= maxDigitSum) return { a: letters(2), d, b: letters(3), r1, r2, c: checkDigit(d, r1, r2) };
  }
};
/** Highest digit sum whose check digit needs no wraparound. */
const NO_WRAP = 9;
/** Valid parts for building an invalid code: the digit sum never wraps (single defect). */
const baseParts = (d: number): Parts => validParts(d, 0, NO_WRAP);
/** A valid code to break in exactly one place: discount 1-8 (9 alone forces 9-0-0), digit sum never wraps. */
const baseCode = (): string => join(baseParts(int(1, 8)));
const replaceAt = (text: string, index: number, char: string): string =>
  text.slice(0, index) + char + text.slice(index + 1);
const times = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));

// ---------- subsets: one per sub-scenario ----------
type Intent = { verdict: 'applied' } | { verdict: 'rejected'; reason: RejectReason } | { verdict: 'absent' };
type Draft = { input: string; note?: string };
type SubsetSpec = { name: string; caseId: string; pick: 'all' | number; tags: string[]; intent: Intent; codes: Draft[] };

const applied: Intent = { verdict: 'applied' };
const rejected = (reason: RejectReason): Intent => ({ verdict: 'rejected', reason });

const subsets: SubsetSpec[] = [
  {
    name: 'spec examples', caseId: 'TC-US2-01', pick: 'all', tags: [], intent: applied,
    codes: [
      { input: 'AF3-FJK-418', note: 'Story 2 example: 3 + 4 + 1 = 8' },
      { input: 'JJ5-OPQ-320', note: 'Story 2 example: 5 + 3 + 2 = 10, check digit 0' },
    ],
  },
  ...times(9, (i) => {
    const d = i + 1;
    return {
      name: `valid ${d * 10}% discount`, caseId: 'TC-US2-02', pick: 1, tags: [], intent: applied,
      codes: times(3, () => ({ input: join(validParts(d)) })),
    } satisfies SubsetSpec;
  }),
  {
    name: 'valid with check digit wrap', caseId: 'TC-US2-03', pick: 2, tags: [], intent: applied,
    codes: times(8, () => {
      const p = validParts(int(1, 9), 10);
      return { input: join(p), note: `${p.d} + ${p.r1} + ${p.r2} = ${p.d + p.r1 + p.r2}, check digit ${p.c}` };
    }),
  },
  {
    name: 'valid after digit swap', caseId: 'TC-US2-04', pick: 2, tags: ['@business-risk'], intent: applied,
    codes: times(6, () => {
      for (;;) {
        const base = validParts(int(1, 8));
        if (base.r1 > base.d) {
          const swapped: Parts = { ...base, d: base.r1, r1: base.d };
          return {
            input: join(swapped),
            note: `Swap of ${join(base)}: ${base.d * 10}% becomes ${swapped.d * 10}%, same check digit`,
          };
        }
      }
    }),
  },
  {
    name: 'invalid check digit', caseId: 'TC-US2-05', pick: 2, tags: [], intent: rejected('checksum'),
    codes: times(8, () => {
      const p = baseParts(int(1, 8));
      const wrong = (p.c + int(1, 9)) % 10;
      return { input: join({ ...p, c: wrong }), note: `Expected check digit ${p.c}, given ${wrong}` };
    }),
  },
  {
    name: 'invalid zero discount', caseId: 'TC-US2-06', pick: 2, tags: ['@assumption-A3'], intent: rejected('zero-discount'),
    codes: times(6, () => ({ input: join(baseParts(0)), note: 'Check digit correct; only the 0% discount is wrong' })),
  },
  {
    name: 'invalid lowercase letters', caseId: 'TC-US2-07', pick: 2, tags: ['@assumption-A1'], intent: rejected('format'),
    codes: [
      ...times(2, () => ({ input: baseCode().toLowerCase(), note: 'All letters lowercase' })),
      ...times(2, () => {
        const c = baseCode();
        return { input: replaceAt(c, 0, c.charAt(0).toLowerCase()), note: 'First letter lowercase' };
      }),
      ...times(2, () => {
        const c = baseCode();
        return { input: c.slice(0, 4) + c.slice(4, 7).toLowerCase() + c.slice(7), note: 'Middle segment lowercase' };
      }),
    ],
  },
  {
    name: 'invalid surrounding whitespace', caseId: 'TC-US2-08', pick: 2, tags: ['@assumption-A2'], intent: rejected('format'),
    codes: [
      ...times(2, () => ({ input: ` ${baseCode()}`, note: 'Leading space' })),
      ...times(2, () => ({ input: `${baseCode()} `, note: 'Trailing space' })),
      ...times(2, () => ({ input: `  ${baseCode()}  `, note: 'Spaces on both sides' })),
      { input: '   ', note: 'Whitespace only: not empty, so judged and rejected' },
    ],
  },
  {
    name: 'invalid separators', caseId: 'TC-US2-09', pick: 2, tags: [], intent: rejected('format'),
    codes: [
      { input: baseCode().replaceAll('-', ''), note: 'No hyphens' },
      { input: replaceAt(baseCode(), 3, ''), note: 'First hyphen missing' },
      { input: replaceAt(baseCode(), 7, ''), note: 'Second hyphen missing' },
      { input: baseCode().replaceAll('-', ' '), note: 'Spaces instead of hyphens' },
      { input: baseCode().replaceAll('-', '_'), note: 'Underscores instead of hyphens' },
      { input: baseCode().replaceAll('-', '.'), note: 'Dots instead of hyphens' },
      { input: baseCode().replaceAll('-', '\u2013'), note: 'En dashes instead of hyphens' },
      { input: baseCode().replaceAll('-', '/'), note: 'Slashes instead of hyphens' },
    ],
  },
  {
    name: 'invalid length', caseId: 'TC-US2-10', pick: 2, tags: [], intent: rejected('format'),
    codes: [
      { input: replaceAt(baseCode(), 0, ''), note: 'First segment one letter short' },
      { input: `${letters(1)}${baseCode()}`, note: 'First segment one letter long' },
      { input: replaceAt(baseCode(), 4, ''), note: 'Middle segment one letter short' },
      { input: replaceAt(baseCode(), 4, `${letters(1)}${letters(1)}`), note: 'Middle segment one letter long' },
      { input: baseCode().slice(0, 10), note: 'Last segment one digit short' },
      { input: `${baseCode()}${digit()}`, note: 'Last segment one digit long' },
      { input: baseCode().slice(0, 7), note: 'Truncated after the middle segment' },
      { input: `${baseCode()}-${baseCode()}`, note: 'Two codes joined' },
    ],
  },
  {
    name: 'invalid character class', caseId: 'TC-US2-11', pick: 2, tags: [], intent: rejected('format'),
    codes: [
      { input: replaceAt(baseCode(), 0, String(digit())), note: 'Digit in letter position 1' },
      { input: replaceAt(baseCode(), 5, String(digit())), note: 'Digit in middle segment' },
      { input: replaceAt(baseCode(), 2, letters(1)), note: 'Letter in the discount position' },
      { input: replaceAt(baseCode(), 8, letters(1)), note: 'Letter in the first random digit' },
      { input: replaceAt(baseCode(), 10, letters(1)), note: 'Letter in the check digit position' },
      { input: replaceAt(baseCode(), 1, '#'), note: 'Symbol in letter position 2' },
      { input: replaceAt(baseCode(), 9, '+'), note: 'Symbol in the second random digit' },
      { input: '000-000-000', note: 'Digits only' },
    ],
  },
  {
    name: 'invalid non-ASCII letters', caseId: 'TC-US2-12', pick: 2, tags: ['@assumption-A1'], intent: rejected('format'),
    codes: [
      { input: replaceAt(baseCode(), 0, '\u00C1'), note: 'Accented A' },
      { input: replaceAt(baseCode(), 4, '\u00D1'), note: 'N with tilde' },
      { input: replaceAt(baseCode(), 5, '\u00DC'), note: 'U with diaeresis' },
      { input: replaceAt(baseCode(), 6, '\u00C7'), note: 'C with cedilla' },
      { input: replaceAt(baseCode(), 0, '\u0410'), note: 'Cyrillic letter that looks like A' },
      { input: replaceAt(baseCode(), 1, '\u0391'), note: 'Greek letter that looks like A' },
      { input: replaceAt(baseCode(), 4, '\u0141'), note: 'L with stroke (Latin Extended-A)' },
      { input: replaceAt(baseCode(), 6, '\uFF21'), note: 'Full-width A' },
    ],
  },
  {
    name: 'no code entered', caseId: 'TC-US2-13', pick: 'all', tags: ['@assumption-A5'], intent: { verdict: 'absent' },
    codes: [{ input: '', note: 'Empty field: no promotional message expected' }],
  },
];

// ---------- self-check, then write ----------
const seen = new Map<string, string>();
const problems: string[] = [];

const dataset = {
  generator: 'tools/generate-promo-codes.ts',
  interpretation: 'specs/002-promo-codes/interpretation.md',
  seed: SEED,
  subsets: subsets.map((s) => ({
    name: s.name,
    caseId: s.caseId,
    pick: s.pick,
    tags: s.tags,
    codes: s.codes.map((draft) => {
      const verdict = evaluatePromo(draft.input);
      const shown = JSON.stringify(draft.input);
      if (verdict.kind !== s.intent.verdict) {
        problems.push(`${s.name}: ${shown} meant ${s.intent.verdict}, oracle says ${verdict.kind}`);
      } else if (s.intent.verdict === 'rejected' && verdict.kind === 'rejected' && verdict.reason !== s.intent.reason) {
        problems.push(`${s.name}: ${shown} meant ${s.intent.reason}, oracle says ${verdict.reason}`);
      }
      const owner = seen.get(draft.input);
      if (owner) problems.push(`${shown} appears in both "${owner}" and "${s.name}"`);
      seen.set(draft.input, s.name);
      return {
        input: draft.input,
        verdict: verdict.kind,
        ...(verdict.kind === 'rejected' ? { reason: verdict.reason } : {}),
        ...(verdict.kind === 'applied' ? { discountPercent: verdict.discountPercent } : {}),
        expectedMessage: expectedPromoMessage(draft.input),
        ...(draft.note ? { note: draft.note } : {}),
      };
    }),
  })),
};

if (problems.length > 0) {
  console.error(`Self-check failed, nothing written:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}

writeFileSync(OUTPUT, `${JSON.stringify(dataset, null, 2)}\n`);
const total = dataset.subsets.reduce((sum, s) => sum + s.codes.length, 0);
console.log(`Wrote ${total} codes in ${dataset.subsets.length} subsets (seed ${SEED}) to ${OUTPUT.pathname}`);
