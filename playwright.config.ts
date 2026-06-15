import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
require('dotenv').config();

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './e2e-tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Defines a file to be used to set up environment for all tests. */
  globalSetup: require.resolve('./global-setup'),
  /* Defines a file to be used to tear down the test environment after all tests run. */
  globalTeardown: require.resolve('./global-teardown'),
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: 1 ,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',

  timeout: 45000,
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */

  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: 'https://localhost:4200',
    /* Sets whether to ignore HTTPS errors. TODO: At some point attempt to fix the certificate issues when running in localhost so that this can be removed. */
    ignoreHTTPSErrors: true,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      /* This sets up the global set up. Note that the browser projects have 'setup' as a dependency. */
      name: 'setup',
      testMatch: /global.setup\.ts/,
    },

    {
      name: 'chromium',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'],
    },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], },
      dependencies: ['setup'],
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
    },
  ],


});
