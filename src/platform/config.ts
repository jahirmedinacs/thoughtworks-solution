/**
 * The only module in src/ that reads process.env.
 *
 * TEST_SEED and TEST_TODAY are fixed ONCE per run: playwright.config.ts imports this module in the
 * main process, the `??=` defaults land in process.env there, and every worker inherits them.
 * So all workers draw the same samples and judge dates against the same month.
 * BASE_URL comes from mise.toml [env]; it is required, so a run outside mise fails at once.
 */
import { z } from 'zod';

process.env['TEST_SEED'] ??= String(Date.now() % 2 ** 31);
process.env['TEST_TODAY'] ??= new Date().toISOString().slice(0, 10); // UTC, like most servers

const EnvSchema = z.object({
  BASE_URL: z.url().endsWith('/', 'BASE_URL must end with "/" so relative paths stay under the candidate path'),
  TEST_SEED: z.coerce.number().int().nonnegative(),
  TEST_TODAY: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  PICK_ALL: z.enum(['0', '1']).default('0'),
  CI: z.string().optional(),
  PW_LANE: z.enum(['bundled', 'farm', 'browserstack']).default('bundled'),
  FARM_WS_URL: z.string().optional(),
});

const env = EnvSchema.parse(process.env);

export const runSettings = {
  baseUrl: env.BASE_URL,
  seed: env.TEST_SEED,
  pickAll: env.PICK_ALL === '1',
  todayIso: env.TEST_TODAY,
  isCi: env.CI === 'true' || env.CI === '1',
  lane: env.PW_LANE,
  farmWsUrl: env.FARM_WS_URL ?? 'ws://farm:3000/',
} as const;

export type RunSettings = typeof runSettings;
