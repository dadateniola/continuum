// A phone-sized pass through the site.

import {
  test,
  expect,
  clickInActive,
  expectSettled,
  openFirstPage,
} from "./helpers";

test("menu, Projects and a project on a phone, with no sideways scroll", async ({
  page,
}) => {
  await openFirstPage(page, "/");

  await page.locator("header").getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#site-menu")).toBeVisible();
  await page.locator('#site-menu a[href="/projects"]').click();
  await expectSettled(page, { path: "/projects" });

  await clickInActive(page, 'a[href="/projects/wisteria-season"]');
  await expectSettled(page, { path: "/projects/wisteria-season" });

  const overflows = await page.evaluate(() => {
    const scroller = document.querySelector(
      "[data-stage=active] [data-scroller]",
    )!;
    return scroller.scrollWidth > scroller.clientWidth;
  });
  expect(overflows).toBe(false);
});
