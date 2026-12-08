import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The level 0 test site's build
    "tests/minimal-site/.next/**",
    // The starter's build and test output
    "starter/.next/**",
    "starter/test-results/**",
    "starter/playwright-report/**",
    // Playwright output
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
