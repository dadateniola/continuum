// The engine's presets (@/transition/presets), driven through the debug
// panel's "Force transition" picker. Each one runs both ways, and is cut off
// mid-way by Back. Reduced motion replaces every transition, so these run
// with normal motion only.

import {
  test,
  expect,
  clickInActive,
  expectSettled,
  isReducedMotion,
  openFirstPage,
} from "./helpers";
import type { Page } from "@playwright/test";

const PRESETS = ["fade", "slide", "lift", "curtain", "uncover"];

const force = (page: Page, name: string) =>
  page.getByLabel("Force transition").selectOption(name);

/** Resolves once a page is moving with `name` (entering, or leaving above). */
const seen = (page: Page, name: string) =>
  page.waitForSelector(`[data-stage][data-transition="${name}"]`, {
    state: "attached",
  });

test.beforeEach(({}, testInfo) => {
  test.skip(isReducedMotion(testInfo), "reduced motion replaces presets");
});

for (const name of PRESETS) {
  test(`${name}: forward and back`, async ({ page }) => {
    await openFirstPage(page, "/");
    await force(page, name);

    const forward = seen(page, name);
    await clickInActive(page, 'a[href="/projects"]');
    await forward;
    await expectSettled(page, { path: "/projects" });

    // Back runs it the other way (direction -1)
    const back = seen(page, name);
    await page.goBack();
    await back;
    await expectSettled(page, { path: "/" });
  });

  test(`${name}: cut off mid-way`, async ({ page }) => {
    await openFirstPage(page, "/");
    await force(page, name);

    await clickInActive(page, 'a[href="/projects"]');
    await seen(page, name);
    await page.waitForTimeout(300);
    await page.goBack();
    await expectSettled(page, { path: "/" });
  });
}

test("rapid navigation in mix mode (any transition after any other)", async ({
  page,
}) => {
  await openFirstPage(page, "/");
  await force(page, "mix");

  const spam = page.getByRole("button", { name: /^Spam/ });
  await spam.click();
  await expect(spam).toHaveText(/^Spamming/);
  await expect(spam).toHaveText(/^Spam \d+ pages$/, { timeout: 15_000 });
  const path = await page.evaluate(() => location.pathname);
  await expectSettled(page, { path, timeout: 15_000 });
});
