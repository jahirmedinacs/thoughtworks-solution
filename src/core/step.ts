/**
 * `@step` decorator for flow methods (specs/102-e2e-wiring T204, D14, D21 Engine).
 *
 * Wraps each decorated async flow method through the instance's injected `EvidenceRecorder`,
 * so every flow action runs inside a named step and records screenshot evidence in `finally`
 * (including on failure) without any `@playwright/test` import in `src/core/`.
 */
import type { EvidenceRecorder } from './evidence.ts';

export interface HasEvidence {
  readonly evidence: EvidenceRecorder;
}

type AsyncMethod<This, Args extends unknown[], Return> = (this: This, ...args: Args) => Promise<Return>;

export function step<This extends HasEvidence, Args extends unknown[], Return>(
  title?: string | ((...args: Args) => string),
) {
  return function decorate(
    target: AsyncMethod<This, Args, Return>,
    context: ClassMethodDecoratorContext<This, AsyncMethod<This, Args, Return>>,
  ): AsyncMethod<This, Args, Return> {
    const defaultName = String(context.name);
    return async function wrapped(this: This, ...args: Args): Promise<Return> {
      const stepTitle = typeof title === 'function' ? title(...args) : (title ?? defaultName);
      return this.evidence.runStep(stepTitle, () => target.apply(this, args));
    };
  };
}
