/**
 * Evidence port and step-runner port (specs/102-e2e-wiring T203, D14, D21 Engine).
 *
 * Pure TypeScript kernel: imports nothing from @playwright/test or target-app layers.
 * Concrete adapters (Playwright test.step + JPEG screenshot capture) are wired in src/fixtures/base.ts.
 */

export interface StepAttachmentTarget {
  attach(name: string, options: { readonly path: string; readonly contentType: string }): Promise<void>;
}

export interface EvidenceRecorder {
  /** Wrap an action in a named step and capture evidence inside `finally`, even if the action throws. */
  runStep<T>(title: string, action: () => Promise<T>): Promise<T>;
}

/** Null Object recorder for API tests or runs without a browser page (D14, D21). */
export class NullEvidenceRecorder implements EvidenceRecorder {
  async runStep<T>(_title: string, action: () => Promise<T>): Promise<T> {
    return action();
  }
}
