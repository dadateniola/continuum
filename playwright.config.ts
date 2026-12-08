// Browser tests for the transition engine and the demo site.
//
//   npm run test:e2e        production build (what visitors get)
//   npm run test:e2e:dev    next dev (React Strict Mode runs effects twice)
//
// First time only: npx playwright install chromium
// See tests/README.md for what each spec covers.

import { defineConfig, devices } from "@playwright/test";

const PORT = 3230;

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
      testIgnore: /mobile\.spec/,
    },
    {
      name: "reduced-motion",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        contextOptions: { reducedMotion: "reduce" },
      },
      testIgnore: /mobile\.spec/,
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      testMatch: /mobile\.spec/,
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    // The debug panel's Spam button is part of the tests
    env: { NEXT_PUBLIC_DEBUG_PANEL: "true", NEXT_TELEMETRY_DISABLED: "1" },
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
