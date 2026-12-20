import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  // Stop the suite before the CI job limit so reporters can finish writing.
  globalTimeout: process.env.CI ? 10 * 60 * 1000 : 0,

  use: {
    trace: process.env.CI ? 'retain-on-failure' : 'off',
    screenshot: process.env.CI ? 'only-on-failure' : 'off',
  },

  // list = progress in the terminal, html = Playwright's own report,
  // allure-playwright = writes allure-results/ (with the epic/feature/story/severity labels).
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
  ],

  projects: [
    {
      name: 'automation-exercise',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://automationexercise.com',
        // The site marks form fields with data-qa="...", so getByTestId() looks for that attribute.
        testIdAttribute: 'data-qa',
      },
      testMatch: '**/finalTask.spec.ts',
    },
  ],
});
