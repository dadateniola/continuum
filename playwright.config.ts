// Browser tests for the transition engine and the demo site.
//
//   npm run test:e2e        production build (what visitors get)
//   npm run test:e2e:dev    next dev (React Strict Mode runs effects twice)
//
// First time only: npx playwright install chromium
// See tests/README.md for what each spec covers.

import { defineConfig, devices } from "@playwright/test";

const PORT = 3230;
/**
 * The test-only site (tests/minimal-site): the level 0 config (only routes,
 * every default on) and the Picture test pages.
 */
const MINIMAL_PORT = 3232;
const MINIMAL = "tests/minimal-site";
/** The starter (starter/), with its own tests in starter/tests. */
const STARTER_PORT = 3234;
const STARTER = "starter";

export default defineConfig({
  testDir: "./tests/e2e",
  // Animations are timing-sensitive: one test at a time keeps them honest
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 8_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
      testIgnore: /mobile\.spec|minimal\.spec|picture\.spec/,
    },
    {
      name: "reduced-motion",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        contextOptions: { reducedMotion: "reduce" },
      },
      testIgnore: /mobile\.spec|minimal\.spec|picture\.spec/,
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      testMatch: /mobile\.spec/,
    },
    {
      name: "minimal",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        baseURL: `http://localhost:${MINIMAL_PORT}`,
      },
      testMatch: /minimal\.spec|picture\.spec/,
    },
    {
      name: "minimal-reduced-motion",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        baseURL: `http://localhost:${MINIMAL_PORT}`,
        contextOptions: { reducedMotion: "reduce" },
      },
      testMatch: /picture\.spec/,
    },
    {
      name: "starter",
      testDir: "./starter/tests",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        baseURL: `http://localhost:${STARTER_PORT}`,
      },
    },
    {
      name: "starter-reduced-motion",
      testDir: "./starter/tests",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        baseURL: `http://localhost:${STARTER_PORT}`,
        contextOptions: { reducedMotion: "reduce" },
      },
    },
  ],
  webServer: [
    {
      command: `npm run build && npm run start -- -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      // The debug panel's Spam button is part of the tests
      env: { NEXT_PUBLIC_DEBUG_PANEL: "true", NEXT_TELEMETRY_DISABLED: "1" },
      reuseExistingServer: !process.env.CI,
      timeout: 300_000,
    },
    {
      command: `npx next build ${MINIMAL} && npx next start ${MINIMAL} -p ${MINIMAL_PORT}`,
      url: `http://localhost:${MINIMAL_PORT}`,
      env: { NEXT_TELEMETRY_DISABLED: "1" },
      reuseExistingServer: !process.env.CI,
      timeout: 300_000,
    },
    {
      command: `npx next build ${STARTER} && npx next start ${STARTER} -p ${STARTER_PORT}`,
      url: `http://localhost:${STARTER_PORT}`,
      env: { NEXT_TELEMETRY_DISABLED: "1" },
      reuseExistingServer: !process.env.CI,
      timeout: 300_000,
    },
  ],
});
