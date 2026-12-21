/**
 * Architecture & boundary rules (specs/101-toolchain, T110).
 *
 * Enforces three invariants:
 * 1. One-way layer DAG from docs/architecture.md and AGENTS.md;
 * 2. D21 side boundary: engine files never import target-app (MarsAir) files;
 * 3. Plain-Node boundary: tools/ and allurerc.mjs import only modules that need no tsconfig path aliases.
 */

// Exact engine paths listed in docs/decisions.md (D21).
const ENGINE_PATHS = [
  '^allurerc\\.mjs$',
  '^src/core/',
  '^src/platform/',
  '^src/domain/(geometry|text)\\.ts$',
  '^src/data/random\\.ts$',
  '^src/fixtures/base\\.ts$',
  '^src/capabilities/ui/screenshot-evidence\\.ts$',
  '^src/capabilities/api/(http-port|playwright-http-adapter)\\.ts$',
  '^tools/(doctor|container|check-assertions|agent-sync|agent-context|publish-report)\\.ts$',
].join('|');

/** @type {import('dependency-cruiser').IConfiguration} */
export default {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Circular dependencies break one-way layer architecture.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'domain-imports-nothing',
      severity: 'error',
      comment: 'src/domain is pure TypeScript and may only import other src/domain modules.',
      from: { path: '^src/domain/' },
      to: { pathNot: '^src/domain/' },
    },
    {
      name: 'core-imports-no-other-layer',
      severity: 'error',
      comment: 'src/core may not import any other layer in src/ or tests/.',
      from: { path: '^src/core/' },
      to: { path: '^(src|tests|tools)/', pathNot: '^src/core/' },
    },
    {
      name: 'platform-only-core',
      severity: 'error',
      comment: 'src/platform may import only src/platform and src/core.',
      from: { path: '^src/platform/' },
      to: { path: '^(src|tests|tools)/', pathNot: '^src/(platform|core)/' },
    },
    {
      name: 'data-only-domain',
      severity: 'error',
      comment: 'src/data may import only src/data and src/domain.',
      from: { path: '^src/data/' },
      to: { path: '^(src|tests|tools)/', pathNot: '^src/(data|domain)/' },
    },
    {
      name: 'capabilities-only-domain-core',
      severity: 'error',
      comment: 'src/capabilities may import only src/capabilities, src/domain and src/core.',
      from: { path: '^src/capabilities/' },
      to: { path: '^(src|tests|tools)/', pathNot: '^src/(capabilities|domain|core)/' },
    },
    {
      name: 'flows-only-capabilities-domain-core',
      severity: 'error',
      comment: 'src/flows may import only src/flows, src/capabilities, src/domain and src/core.',
      from: { path: '^src/flows/' },
      to: { path: '^(src|tests|tools)/', pathNot: '^src/(flows|capabilities|domain|core)/' },
    },
    {
      name: 'queries-only-capabilities-domain-core',
      severity: 'error',
      comment: 'src/queries may import only src/queries, src/capabilities, src/domain and src/core.',
      from: { path: '^src/queries/' },
      to: { path: '^(src|tests|tools)/', pathNot: '^src/(queries|capabilities|domain|core)/' },
    },
    {
      name: 'fixtures-no-tests',
      severity: 'error',
      comment: 'src/fixtures may import layers below it, never tests/ or tools/.',
      from: { path: '^src/fixtures/' },
      to: { path: '^(tests|tools)/' },
    },
    {
      name: 'tests-only-fixtures-data-domain',
      severity: 'error',
      comment: 'tests/ may import only tests/, src/fixtures, src/data and src/domain.',
      from: { path: '^tests/' },
      to: { path: '^(src|tools)/', pathNot: '^src/(fixtures|data|domain)/' },
    },
    {
      name: 'engine-never-imports-target-app',
      severity: 'error',
      comment: 'D21: Engine files may never import target-app (MarsAir) files.',
      from: { path: ENGINE_PATHS },
      to: { path: '^(src|tests|tools)/', pathNot: ENGINE_PATHS },
    },
    {
      name: 'tools-plain-node-imports-only',
      severity: 'error',
      comment: 'Plain Node does not read tsconfig paths; tools/ may import only src/domain/* and src/data/random.ts.',
      from: { path: '^tools/' },
      to: { path: '^(src|tests)/', pathNot: '^(src/domain/|src/data/random\\.ts$)' },
    },
    {
      name: 'allurerc-plain-node-imports-only',
      severity: 'error',
      comment:
        'Plain Node does not read tsconfig paths; allurerc.mjs may import only src/core/* and src/platform/allure-known-issues.ts.',
      from: { path: '^allurerc\\.mjs$' },
      to: { path: '^(src|tests|tools)/', pathNot: '^(src/core/|src/platform/allure-known-issues\\.ts$)' },
    },
    {
      name: 'allure-known-issues-only-core',
      severity: 'error',
      comment:
        'Plain Node loads src/platform/allure-known-issues.ts via allurerc.mjs; it may import only src/core/*, never sibling platform modules.',
      from: { path: '^src/platform/allure-known-issues\\.ts$' },
      to: { path: '^(src|tests|tools)/', pathNot: '^src/core/' },
    },
    {
      name: 'no-importing-root-configs',
      severity: 'error',
      comment: 'Root config files are entry points and may not be imported by src/, tests/ or tools/.',
      from: { path: '^(src|tests|tools)/' },
      to: { path: '^(allurerc\\.mjs|playwright\\.config\\.ts)$' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
    },
  },
};
