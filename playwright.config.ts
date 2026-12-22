import { defineConfig, devices } from '@playwright/test';
import { env } from './src/core/config/env.js';

export default defineConfig({
  testDir: './tests',

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // A test that passes only on retry must not produce a green CI run.
  failOnFlakyTests: !!process.env.CI,
  workers: process.env.CI ? 1 : undefined,

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'e2e',
      testDir: './tests/e2e',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: env.uiBaseUrl,
      },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: env.apiBaseUrl,
      },
    },
    {
      name: 'mocking',
      testDir: './tests/mocking',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      // Flows across the Books UI and API. The fixtures set the base URL.
      name: 'hybrid',
      testDir: './tests/hybrid',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      // Tests of the framework itself: no browser and no external application.
      name: 'framework',
      testDir: './tests/framework',
    },
  ],
});
