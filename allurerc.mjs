import { defineConfig } from 'allure';

export default defineConfig({
  name: 'MarsAir Test Automation Suite',
  output: './reports/allure-report',
  historyPath: './reports/history.jsonl',
});
