// Inside pages: scroll reveals at a restored position, and the Projects
// index hover preview (recipes/hover-preview) in the page's portal slot.

import type { Page } from "@playwright/test";
import {
  test,
  expect,
  isReducedMotion,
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

// The preview in the Projects index (recipes/hover-preview): where it is,
// how visible, and which project it shows
const preview = (page: Page) =>
  page.evaluate(() => {
    const element = document.querySelector(
      "[data-stage=active] [data-stage-portal] > div",
    )!;
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      opacity: Number(style.opacity),
      shown: style.visibility === "visible",
      alt: element.querySelector("img")?.alt ?? null,
    };
  });

/** The index's first row (its links hold no shared image, unlike the grid's). */
const FIRST_ROW =
  "li:first-child > a[href^='/projects/']:not(:has([data-shared]))";

/** The index rows (not the grid cards, which hold the shared images). */
const indexRows = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll(
        "[data-stage=active] ul a[href^='/projects/']",
      ),
    ]
      .filter((link) => !link.querySelector("[data-shared]"))
      .map((link) => {
        const { x, y, width, height } = link.getBoundingClientRect();
        return { x, y, width, height };
      }),
  );

test("the Projects index preview jumps to the pointer, follows it, and scales out", async ({
  page,
}, testInfo) => {
  test.skip(isReducedMotion(testInfo), "checks the animation in and out");
  await openFirstPage(page, "/projects");
  await scrollActiveTo(page, FIRST_ROW);
  const [first, , , fourth] = await indexRows(page);
  const near = (a: number, b: number) => Math.abs(a - b) < 4;

  // Entering: already at the pointer as it starts to appear
  await page.mouse.move(first.x + 300, first.y - 80);
  await page.mouse.move(first.x + 300, first.y + first.height / 2);
  await expect.poll(async () => (await preview(page)).shown).toBe(true);
  const entered = await preview(page);
  expect(
    near(entered.x, first.x + 300) &&
      near(entered.y, first.y + first.height / 2),
  ).toBe(true);
  await expect.poll(async () => (await preview(page)).opacity).toBe(1);

  // Leaving: it scales out with its image still in it
  await page.mouse.move(first.x + 300, first.y - 120, { steps: 3 });
  const leaving = await preview(page);
  expect(leaving.alt).not.toBeNull();
  await expect.poll(async () => (await preview(page)).shown).toBe(false);

  // Entering somewhere else: it jumps there, not gliding from where it left
  await page.mouse.move(fourth.x + 900, fourth.y + fourth.height / 2);
  await expect.poll(async () => (await preview(page)).shown).toBe(true);
  const again = await preview(page);
  expect(near(again.x, fourth.x + 900)).toBe(true);
  expect(again.alt).toMatch(/./);
});

test("a row scrolled under a still pointer shows its preview at the pointer", async ({
  page,
}) => {
  await openFirstPage(page, "/projects");
  await scrollActiveTo(page, FIRST_ROW);
  const [first] = await indexRows(page);

  // Just above the list, then scroll it up under the pointer
  const pointer = { x: first.x + 400, y: first.y - 40 };
  await page.mouse.move(pointer.x, pointer.y);
  await page.mouse.wheel(0, 120);

  await expect.poll(async () => (await preview(page)).shown).toBe(true);
  const shown = await preview(page);
  expect(Math.abs(shown.x - pointer.x)).toBeLessThan(4);
  expect(Math.abs(shown.y - pointer.y)).toBeLessThan(4);
});
