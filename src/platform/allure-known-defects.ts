/**
 * Allure adapter for known defects (D13 report view, D14, D21 Engine).
 *
 * Playwright reports a known defect as an expected failure, and the stock Allure reporter
 * turns every expected outcome into "passed", so a logged bug would look green in Allure.
 * This reporter extends the stock one and changes one thing: when a test fails as expected
 * and names its bug, Allure receives it as a failure that says so:
 * - the status is failed (or broken on a timeout), with the real error;
 * - the error message starts with `[<bug ID>]`, which src/platform/allure-known-issues.ts
 *   matches to a known-issue resolution;
 * - the result carries the bug's severity, its issue link and the labels in DEFECT_LABEL.
 *
 * Playwright's own verdict is untouched: the run still passes on known defects (D13).
 * A known defect that passes is left to the stock reporter, which reports it as failed.
 */
import type { TestCase, TestResult } from '@playwright/test/reporter';
import { AllureReporter } from 'allure-playwright';
import { DEFECT_ANNOTATION, DEFECT_LABEL } from '@core/known-defect';

/** Content type of allure-js-commons' runtime messages, the reporter's own channel for metadata. */
const ALLURE_MESSAGE = 'application/vnd.allure.message+json';

type KnownDefect = {
  readonly bugId: string;
  readonly title: string;
  readonly severity: string | undefined;
  readonly url: string | undefined;
};

function knownDefectOf(test: TestCase, result: TestResult): KnownDefect | undefined {
  const failedAsExpected = test.expectedStatus === 'failed' && (result.status === 'failed' || result.status === 'timedOut');
  if (!failedAsExpected) return undefined;
  const described = (type: string) => result.annotations.find((a) => a.type === type)?.description;
  const bugId = described('fail');
  if (!bugId) return undefined;
  const issue = described(DEFECT_ANNOTATION.issue) ?? bugId;
  return {
    bugId,
    title: issue.startsWith(`${bugId}: `) ? issue.slice(bugId.length + 2) : issue,
    severity: described(DEFECT_ANNOTATION.severity),
    url: described(DEFECT_ANNOTATION.url),
  };
}

function allureMetadata(defect: KnownDefect): TestResult['attachments'][number] {
  const labels = [
    { name: 'tag', value: DEFECT_LABEL.tag },
    { name: DEFECT_LABEL.id, value: defect.bugId },
    { name: DEFECT_LABEL.title, value: defect.title },
    ...(defect.severity ? [{ name: 'severity', value: defect.severity }] : []),
  ];
  const links = defect.url ? [{ type: 'issue', name: defect.bugId, url: defect.url }] : [];
  return {
    name: 'allure-known-defect',
    contentType: ALLURE_MESSAGE,
    body: Buffer.from(JSON.stringify({ type: 'metadata', data: { labels, links } })),
  };
}

export default class KnownDefectAllureReporter extends AllureReporter {
  override async onTestEnd(test: TestCase, result: TestResult): Promise<void> {
    const defect = knownDefectOf(test, result);
    if (!defect) return super.onTestEnd(test, result);

    // Views, not copies: Playwright's own objects stay as they are for the other reporters.
    const asUnexpected: TestCase = Object.create(test, { expectedStatus: { value: 'passed' } });
    const naming: TestResult = Object.create(result, {
      errors: { value: result.errors.map((e) => ({ ...e, message: `[${defect.bugId}] ${e.message ?? ''}` })) },
      attachments: { value: [...result.attachments, allureMetadata(defect)] },
    });
    return super.onTestEnd(asUnexpected, naming);
  }
}
