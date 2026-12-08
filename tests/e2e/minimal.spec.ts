// Level 0: a site with only routes (tests/minimal-site). Everything else is
// the engine's defaults: the fade, the stage and its layers, the 404 page,
// labels made from paths, smooth scroll. Runs in the "minimal" project.

import {
  test,
  expect,
  activeStage,
  clickInActive,
  expectSettled,
  openFirstPage,
  activeScrollTop,
  scrollActiveTo,
} from "./helpers";

test("navigations fade, with nothing configured", async ({ page }) => {
  await openFirstPage(page, "/");

  // The new page enters with the default transition
  const entering = page.waitForSelector(
    '[data-stage=entering][data-transition="fade"]',
    { state: "attached" },
  );
  await clickInActive(page, 'a[href="/about"]');
  await entering;

  await expectSettled(page, { path: "/about" });
  await expect(page).toHaveURL(/\/about$/);
  await expect(activeStage(page).locator("h1")).toHaveText("About");
  // Focus moves into the new page; its title comes from the path
  await expect(activeStage(page).locator("h1")).toBeFocused();
  await expect(page).toHaveTitle("About");
});

test("the default stage is solid and has the presets' layers", async ({
  page,
}) => {
  await openFirstPage(page, "/");

  const stage = await activeStage(page).evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    overlay: getComputedStyle(element.querySelector("[data-layer=overlay]")!)
      .opacity,
    curtain: getComputedStyle(element.querySelector("[data-layer=curtain]")!)
      .visibility,
  }));

  expect(stage.background).not.toBe("rgba(0, 0, 0, 0)");
  expect(stage).toMatchObject({ overlay: "0", curtain: "hidden" });
});

test.describe("unknown paths", () => {
  // The browser logs the 404 response itself
  test.use({ allowedConsole: [/Failed to load resource/] });

  test("get the default 404 page, with a 404 status", async ({ page }) => {
    const response = await page.goto("/missing");
    expect(response?.status()).toBe(404);
    await expectSettled(page, { path: "/missing" });
    await expect(activeStage(page).locator("h1")).toHaveText("Page not found");

    // Its link home is a normal navigation
    await clickInActive(page, 'a[href="/"]');
    await expectSettled(page, { path: "/" });
  });
});

test("Back returns to where the page was left", async ({ page }) => {
  await openFirstPage(page, "/");
  await scrollActiveTo(page, "[data-far]");
  const left = await activeScrollTop(page);
  expect(left).toBeGreaterThan(500);

  await clickInActive(page, 'a[href="/about"]');
  await expectSettled(page, { path: "/about" });

  await page.goBack();
  await expectSettled(page, { path: "/" });
  expect(Math.abs((await activeScrollTop(page)) - left)).toBeLessThan(5);
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("uses the built-in crossfade", async ({ page }) => {
    await openFirstPage(page, "/");

    const entering = page.waitForSelector(
      '[data-stage=entering][data-transition="reducedMotion"]',
      { state: "attached" },
    );
    await clickInActive(page, 'a[href="/about"]');
    await entering;
    await expectSettled(page, { path: "/about" });
  });
});
