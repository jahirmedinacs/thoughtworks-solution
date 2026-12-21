/**
 * The pre-generated promotional-code dataset, validated with Zod at load time.
 * Regenerate it with `mise run data:promo`; never edit the JSON by hand.
 */
import { z } from 'zod';
import raw from './promo-codes.dataset.json' with { type: 'json' };
import { pickFrom } from './random.ts';

const PromoCodeSchema = z.object({
  input: z.string(),
  verdict: z.enum(['applied', 'rejected', 'absent']),
  reason: z.enum(['format', 'zero-discount', 'checksum']).optional(),
  discountPercent: z.number().int().optional(),
  expectedMessage: z.string().nullable(),
  note: z.string().optional(),
});

const PromoSubsetSchema = z.object({
  name: z.string(),
  caseId: z.string().regex(/^TC-US2-\d{2}$/),
  pick: z.union([z.literal('all'), z.number().int().positive()]),
  tags: z.array(z.string().startsWith('@')),
  codes: z.array(PromoCodeSchema).min(1),
});

const PromoDatasetSchema = z.object({
  generator: z.string(),
  interpretation: z.string(),
  seed: z.number().int(),
  subsets: z.array(PromoSubsetSchema).min(1),
});

export type PromoCode = z.infer<typeof PromoCodeSchema>;
export type PromoSubset = z.infer<typeof PromoSubsetSchema>;

export const promoSubsets: readonly PromoSubset[] = PromoDatasetSchema.parse(raw).subsets;

/** The codes one run exercises: every code when `pickAll` (nightly) or the subset says 'all', else a seeded sample. */
export const pickCodes = (subset: PromoSubset, rand: () => number, pickAll: boolean): PromoCode[] =>
  subset.pick === 'all' ? [...subset.codes] : pickFrom(subset.codes, subset.pick, rand, pickAll);
