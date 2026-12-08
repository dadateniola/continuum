// UI outside the pages: the menu and contact push every page aside (the
// viewport), trap focus while open, and leave nothing behind when closed.

import {
  test,
  expect,
  expectSettled,
  isReducedMotion,
  openFirstPage,
} from "./helpers";

const viewport = (page: import("@playwright/test").Page) =>
  page.locator("[data-viewport]");

test("menu: opening pushes the pages, a link navigates as they slide back", async ({
  page,
}, testInfo) => {
  await openFirstPage(page, "/");
  await page.locator("header").getByRole("button", { name: "Menu" }).click();

  // Open: pages pushed and inert, focus inside the menu
  await expect(viewport(page)).toHaveJSProperty("inert", true);
  await expect(page.locator("#site-menu")).toBeVisible();
  if (!isReducedMotion(testInfo)) {
    await expect
      .poll(() =>
        viewport(page).evaluate(
          (el) => new DOMMatrix(getComputedStyle(el).transform).e,
        ),
      )
      .toBeLessThan(-100);
  }
  await expect
    .poll(() =>
      page.evaluate(() => !!document.activeElement?.closest("#site-menu")),
    )
    .toBe(true);

  await page.locator('#site-menu a[href="/projects"]').click();
  await expectSettled(page, { path: "/projects" });
  await expect(viewport(page)).toHaveJSProperty("inert", false);
  await expect(page.locator("#site-menu")).toBeHidden();
});

test("contact: opens from under, Escape closes it and returns focus", async ({
  page,
}) => {
  await openFirstPage(page, "/");
  const trigger = page
    .locator("header")
    .getByRole("button", { name: "Contact" });
  await trigger.click();

  await expect(page.locator("#contact-sheet")).toBeVisible();
  await expect(viewport(page)).toHaveJSProperty("inert", true);

  await page.keyboard.press("Escape");
  await expect(page.locator("#contact-sheet")).toBeHidden();
  await expectSettled(page, { path: "/" });
  await expect(trigger).toBeFocused();
});

test("menu to contact hand-off, then clicking the pages closes it", async ({
  page,
}) => {
  await openFirstPage(page, "/");
  await page.locator("header").getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#site-menu")).toBeVisible();

  await page
    .locator("#site-menu")
    .getByRole("button", { name: "Contact" })
    .click();
  await expect(page.locator("#contact-sheet")).toBeVisible();
  await expect(page.locator("#site-menu")).toBeHidden();

  // The strip of page still showing above the sheet closes it
  await page.mouse.click(700, 60);
  await expect(page.locator("#contact-sheet")).toBeHidden();
  await expectSettled(page, { path: "/" });
});

test("Tab stays inside the open menu", async ({ page }) => {
  await openFirstPage(page, "/");
  await page.locator("header").getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#site-menu")).toBeVisible();

  for (let i = 0; i < 20; i++) {
    await page.keyboard.press(i % 5 === 4 ? "Shift+Tab" : "Tab");
    const inside = await page.evaluate(
      () => !!document.activeElement?.closest("#site-menu"),
    );
    expect(inside, `focus after ${i + 1} presses`).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expectSettled(page, { path: "/" });
});
