// Inside pages: scroll reveals at a restored position, and the hover preview
// rendered in the page's portal slot.

import {
  test,
  expect,
  clickInActive,
  expectSettled,
  openFirstPage,
  scrollActiveTo,
} from "./helpers";

test("Back restores the scroll position with nothing left hidden", async ({
  page,
}) => {
  await openFirstPage(page, "/");
  await scrollActiveTo(page, '[data-shared="project-station-exit"]');
  await clickInActive(page, 'a[href="/projects/station-exit"]');
  await expectSettled(page, { path: "/projects/station-exit" });

  await page.goBack();
  await expectSettled(page, { path: "/" });

  // Reveals on screen or scrolled past must have played
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll("[data-stage=active] [data-reveal]")]
          .filter((element) => {
            const style = getComputedStyle(element);
            const top = element.getBoundingClientRect().top;
            return (
              top < innerHeight * 0.85 &&
              (style.clipPath.includes("100%") || Number(style.opacity) < 0.05)
            );
          })
          .map((element) => (element as HTMLElement).dataset.reveal),
      ),
    )
    .toEqual([]);
});

test("the Projects index shows a preview that follows the pointer", async ({
  page,
}) => {
  await openFirstPage(page, "/projects");

  // The index row (not the grid card, which holds the shared image)
  const row = page
    .locator('[data-stage=active] a[href="/projects/red-line"]')
    .filter({ hasNot: page.locator("[data-shared]") });
  await row.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const box = (await row.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.4 - 80, box.y - 20);
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height / 2, {
    steps: 8,
  });

  const preview = page.locator("[data-stage=active] [data-stage-portal] > div");
  await expect(preview).toBeVisible();
  await expect(preview.locator("img")).toHaveAttribute(
    "alt",
    /red classic saloon/,
  );
});
