// Browser tests for the site: the engine is connected and every navigation
// ends clean. Run with `npm run test:e2e` (first time only:
// `npx playwright install chromium`). Add your own pages' checks here.

// Imports
import { test as base, expect, type Page } from "@playwright/test";

/** Fails the test on any console error or page error. */
const test = base.extend<{ allowedConsole: RegExp[]; failOnErrors: void }>({
  allowedConsole: [[], { option: true }],
  failOnErrors: [
    async ({ page, allowedConsole }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        const text = message.text();
        if (message.type() !== "error") return;
        if (allowedConsole.some((pattern) => pattern.test(text))) return;
        errors.push(text);
      });
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

const activeStage = (page: Page) => page.locator("[data-stage=active]");

/** Opens a page and waits until React has hydrated it. */
const open = async (page: Page, path: string) => {
  const response = await page.goto(path);
  await page.waitForFunction(() => {
    const stage = document.querySelector("[data-stage=active]");
    return (
      !!stage && Object.keys(stage).some((key) => key.startsWith("__react"))
    );
  });
  return response;
};

/** One page left, active, at `path`, with no inline styles on its stage. */
const expectSettled = async (page: Page, path: string) => {
  await expect(page.locator("[data-stage]")).toHaveCount(1);
  await expect(activeStage(page)).toHaveAttribute("data-path", path);
  await expect(activeStage(page)).not.toHaveAttribute("style", /\S/);
};

test("the first page shows its intro", async ({ page }) => {
  await open(page, "/");
  await expectSettled(page, "/");
  await expect(activeStage(page).locator("h1")).toHaveText("Home");
  await expect(activeStage(page).locator("[data-intro]")).toBeInViewport();
});

test("links fade to the next page (crossfade under reduced motion)", async ({
  page,
}) => {
  await open(page, "/");

  // Reduced motion swaps every transition for the engine's crossfade
  const reduced = await page.evaluate(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const name = reduced ? "reducedMotion" : "fade";
  const entering = page.waitForSelector(
    `[data-stage=entering][data-transition="${name}"]`,
    { state: "attached" },
  );
  await activeStage(page).locator('a[href="/about"]').click();
  await entering;

  await expectSettled(page, "/about");
  await expect(page).toHaveURL(/\/about$/);
  await expect(page).toHaveTitle("About · Site");
  // Focus moves into the new page
  await expect(activeStage(page).locator("h1")).toBeFocused();
});

test("Back returns to the previous page", async ({ page }) => {
  await open(page, "/");
  await activeStage(page).locator('a[href="/about"]').click();
  await expectSettled(page, "/about");

  await page.goBack();
  await expectSettled(page, "/");
  await expect(activeStage(page).locator("h1")).toHaveText("Home");
});

test.describe("unknown paths", () => {
  // The browser logs the 404 response itself
  test.use({ allowedConsole: [/Failed to load resource/] });

  test("get the 404 page, with a 404 status", async ({ page }) => {
    const response = await open(page, "/missing");
    expect(response?.status()).toBe(404);
    await expectSettled(page, "/missing");
    await expect(activeStage(page).locator("h1")).toHaveText("Page not found");
  });
});
