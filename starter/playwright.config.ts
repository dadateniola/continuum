// Browser tests: `npm run test:e2e` builds the site, starts it, and runs
// tests/ with and without reduced motion.
// First time only: npx playwright install chromium

import { defineConfig, devices } from "@playwright/test";

const PORT = 3000;
const desktop = {
  ...devices["Desktop Chrome"],
  viewport: { width: 1440, height: 900 },
};

export default defineConfig({
  testDir: "./tests",
  // Animations are timing-sensitive: one test at a time keeps them honest
  workers: 1,
  fullyParallel: false,
  timeout: 60_000,
  expect: { timeout: 8_000 },
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: desktop },
    {
      name: "reduced-motion",
      use: { ...desktop, contextOptions: { reducedMotion: "reduce" } },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { NEXT_TELEMETRY_DISABLED: "1" },
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
