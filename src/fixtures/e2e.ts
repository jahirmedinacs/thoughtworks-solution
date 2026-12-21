/**
 * MarsAir composition root (walking skeleton): extends the engine's `test` and `runContext` from base.ts.
 *
 * Until 102 T209 wires real flows and queries here, every fixture fails loudly with the name of what is
 * missing, so a spec can never pass by accident.
 */
import { todayFrom, type Today } from '@domain/schedule';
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

const notWiredYet = (fixture: keyof E2EFixtures) => async ({}, _use: unknown): Promise<void> => {
  throw new Error(`Fixture "${fixture}" is not wired yet: implement it in src/fixtures/e2e.ts`);
};

export const test = engineTest.extend<E2EFixtures>({
  search: notWiredYet('search'),
  navigation: notWiredYet('navigation'),
  form: notWiredYet('form'),
  outcome: notWiredYet('outcome'),
  layout: notWiredYet('layout'),
  location: notWiredYet('location'),
});

export { expect };
