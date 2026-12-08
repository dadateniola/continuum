// The same tests against `next dev`: React Strict Mode mounts, unmounts and
// remounts every effect, which catches clean-up bugs a production build hides.

import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

const PORT = 3231;
const MINIMAL_PORT = 3233;

export default defineConfig({
  ...base,
  // Dev compiles each page on first visit: give it more room
  timeout: 120_000,
  use: { ...base.use, baseURL: `http://localhost:${PORT}` },
  projects: base.projects?.map((project) =>
    project.name?.startsWith("minimal")
      ? {
          ...project,
          use: { ...project.use, baseURL: `http://localhost:${MINIMAL_PORT}` },
        }
      : project,
  ),
  webServer: [
    {
      command: `npm run dev -- -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      env: { NEXT_PUBLIC_DEBUG_PANEL: "true", NEXT_TELEMETRY_DISABLED: "1" },
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: `npx next dev tests/minimal-site -p ${MINIMAL_PORT}`,
      url: `http://localhost:${MINIMAL_PORT}`,
      env: { NEXT_TELEMETRY_DISABLED: "1" },
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
