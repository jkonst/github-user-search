import { defineConfig, devices } from '@playwright/test';

/**
 * Run via `ng e2e` (playwright-ng-schematics starts `ng serve` and sets
 * PLAYWRIGHT_TEST_BASE_URL). All api.github.com traffic is mocked in e2e/github-mock.ts.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  workers: process.env['CI'] ? 1 : undefined,
  reporter: process.env['CI'] ? 'line' : 'list',
  timeout: 60_000,
  use: {
    baseURL: process.env['PLAYWRIGHT_TEST_BASE_URL'] ?? 'http://localhost:4201',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
