/**
 * ESLint flat config (specs/101-toolchain, T109).
 *
 * Enforces:
 * - typescript-eslint strict syntax hygiene and eslint-plugin-playwright rules;
 * - no test.fail() in spec files (known defects go in src/data/known-defects.ts, D13);
 * - no-restricted-imports on @playwright/test for ['test', 'expect'] outside src/fixtures/base.ts (D21);
 * - locators restricted to src/capabilities/ (Constitution Engineering Rules);
 * - process.env inside src/ allowed only in src/platform/config.ts.
 */
import js from '@eslint/js';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

const LOCATOR_CALL_SELECTORS = [
  {
    selector:
      'CallExpression[callee.property.name=/^(locator|getByRole|getByLabel|getByText|getByPlaceholder|getByAltText|getByTitle|getByTestId)$/]',
    message: 'Locators must live only inside src/capabilities/ (Constitution Engineering Rules).',
  },
];

const NO_PROCESS_ENV_SELECTOR = {
  selector: 'MemberExpression[object.name="process"][property.name="env"]',
  message: 'Inside src/, only src/platform/config.ts may read process.env (Constitution Engineering Rules).',
};

const NO_TEST_FAIL_IN_SPECS_SELECTOR = {
  selector: 'CallExpression[callee.object.name="test"][callee.property.name="fail"]',
  message:
    'Never call test.fail() in spec files; register known defects in src/data/known-defects.ts with a bug ID (D13, Constitution V).',
};

export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      'reports/**',
      '.mise/**',
      '.agents/**',
      'MasterDocs/**',
      'eslint.config.mjs',
      '.dependency-cruiser.mjs',
      'allurerc.mjs',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@playwright/test',
              importNames: ['test', 'expect'],
              message:
                'Import test and expect from @playwright/test only in src/fixtures/base.ts (D21); types and config helpers stay allowed.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/fixtures/base.ts'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  {
    files: ['src/fixtures/**/*.ts'],
    rules: {
      // Playwright fixture signatures require `{}` destructuring when a fixture has no dependencies.
      'no-empty-pattern': 'off',
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/platform/config.ts'],
    rules: {
      'no-restricted-syntax': ['error', NO_PROCESS_ENV_SELECTOR],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/capabilities/**', 'src/platform/config.ts'],
    rules: {
      'no-restricted-syntax': ['error', NO_PROCESS_ENV_SELECTOR, ...LOCATOR_CALL_SELECTORS],
    },
  },
  {
    files: ['src/capabilities/**/*.ts'],
    plugins: { playwright },
    rules: {
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-raw-locators': 'error',
      'playwright/no-force-option': 'error',
      'playwright/no-element-handle': 'error',
      'playwright/no-eval': 'error',
      'playwright/no-page-pause': 'error',
    },
  },
  {
    files: ['tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-raw-locators': 'error',
      'playwright/no-force-option': 'error',
      'playwright/no-element-handle': 'error',
      'playwright/no-eval': 'error',
      'playwright/no-page-pause': 'error',
      // Data-driven loops construct titles dynamically and skip empty calendar-dependent groups (e.g. past departures in Jan-Jul).
      'playwright/valid-title': 'off',
      'playwright/no-skipped-test': 'off',
      'playwright/no-conditional-in-test': 'off',
      'no-restricted-syntax': ['error', NO_TEST_FAIL_IN_SPECS_SELECTOR, ...LOCATOR_CALL_SELECTORS],
    },
  },
);
