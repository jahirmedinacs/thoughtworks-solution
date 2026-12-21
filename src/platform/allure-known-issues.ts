/**
 * Builds Allure 3's failure categories and known-issue resolutions from the run's own results
 * (specs/102-e2e-wiring T212, D2, D13 report view, D21 Engine).
 *
 * The Allure adapter (src/platform/allure-known-defects.ts) labels each known defect's result
 * with its bug ID, title and issue link, and starts its error message with `[<bug ID>]`. From
 * those labels this module derives:
 * - the category "Known defects", grouped by severity and bug, ahead of "Unexpected failures";
 * - one known-issue resolution per bug, matched by that message prefix, with the bug's link.
 *
 * Plain Node loads this file through allurerc.mjs without tsconfig path aliases, so its import
 * into src/core/ uses a relative .ts path (enforced by check:arch).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFECT_LABEL } from '../core/known-defect.ts';

const FAILURES = ['failed', 'broken'] as const;

type AllureResultRecord = {
  readonly labels?: readonly { readonly name?: string; readonly value?: string }[];
  readonly links?: readonly { readonly type?: string; readonly name?: string; readonly url?: string }[];
};

type DefectRecord = {
  readonly title: string;
  readonly url: string | undefined;
};

type AllureCategory = {
  readonly name: string;
  readonly matchers: {
    readonly statuses: readonly (typeof FAILURES)[number][];
    readonly labels?: Readonly<Record<string, RegExp>>;
  };
  readonly groupBy?: readonly ('severity' | { readonly label: string })[];
};

type AllureResolutionRule =
  | {
      readonly messageRegexp: string;
      readonly comment: string;
      readonly resolution: 'issue';
      readonly issue: { readonly id: string; readonly type: string };
    }
  | {
      readonly messageRegexp: string;
      readonly comment: string;
      readonly resolution: 'accepted';
    };

type AllureKnownIssues = {
  readonly categories: readonly AllureCategory[];
  readonly resolutions: {
    readonly links: Readonly<Record<string, { readonly urlTemplate: string }>>;
    readonly rules: readonly AllureResolutionRule[];
  };
};

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Every known defect named in the results: bug ID -> { title, url }. */
function knownDefectsIn(resultsDir: string): ReadonlyMap<string, DefectRecord> {
  const defects = new Map<string, DefectRecord>();
  if (!existsSync(resultsDir)) return defects;
  for (const file of readdirSync(resultsDir)) {
    if (!file.endsWith('-result.json')) continue;
    const result = JSON.parse(readFileSync(join(resultsDir, file), 'utf8')) as AllureResultRecord;
    const label = (name: string): string | undefined => result.labels?.find((l) => l.name === name)?.value;
    const id = label(DEFECT_LABEL.id);
    if (!id || defects.has(id)) continue;
    const url = result.links?.find((l) => l.type === 'issue' && l.name === id)?.url;
    defects.set(id, { title: label(DEFECT_LABEL.title) ?? id, url });
  }
  return new Map([...defects].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })));
}

export function buildKnownIssues(resultsDir: string): AllureKnownIssues {
  const defects = knownDefectsIn(resultsDir);
  const links = Object.fromEntries(
    [...defects].flatMap(([id, defect]) =>
      // Allure builds an issue link from a template with one %s. Each bug has its own page,
      // so its template is that page with the bug ID as the fragment.
      defect.url ? [[id, { urlTemplate: `${defect.url}#%s` }] as const] : [],
    ),
  );
  const rules: AllureResolutionRule[] = [...defects].map(([id, defect]) => {
    const matcher = { messageRegexp: `^\\[${escapeRegExp(id)}\\]`, comment: defect.title };
    return defect.url
      ? { ...matcher, resolution: 'issue', issue: { id, type: id } }
      : { ...matcher, resolution: 'accepted' };
  });

  return {
    categories: [
      {
        name: 'Known defects',
        matchers: { statuses: FAILURES, labels: { [DEFECT_LABEL.id]: /.+/ } },
        groupBy: ['severity', { label: DEFECT_LABEL.id }],
      },
      { name: 'Unexpected failures', matchers: { statuses: FAILURES } },
    ],
    resolutions: { links, rules },
  };
}
