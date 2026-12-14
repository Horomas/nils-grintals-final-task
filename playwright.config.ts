import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  projects: [
    {
      name: 'automation-exercise',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://automationexercise.com' },
      testMatch: '**/finalTask.spec.ts',
    },
  ],
});
