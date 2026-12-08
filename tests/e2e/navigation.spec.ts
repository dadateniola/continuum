// Page to page: shared-element flights, scroll memory on Back, and rapid
// navigation. Under reduced motion every navigation is a short fade, so the
// mid-transition checks only run with normal motion.

import {
  test,
  expect,
  activeScrollTop,
  clickInActive,
  expectSettled,
  isReducedMotion,
  openFirstPage,
  scrollActiveTo,
  finalPath,
} from "./helpers";

test("card to project, next project, then Back twice", async ({
  page,
}, testInfo) => {
  const reduced = isReducedMotion(testInfo);
  const flight = page.locator("[data-shared-flight]");

  await openFirstPage(page, "/");

  // 1. A home card flies into the project's hero
  await scrollActiveTo(page, '[data-shared="project-cobbled-hours"]');
  const homeScroll = await activeScrollTop(page);
  await clickInActive(page, 'a[href="/projects/cobbled-hours"]');
  if (!reduced)
    await expect(flight, "the card's image is flying").toHaveCount(1);
  await expectSettled(page, { path: "/projects/cobbled-hours" });
  expect(await activeScrollTop(page), "a link starts at the top").toBe(0);

  // 2. The next-project band flies into the next project's hero
  await scrollActiveTo(
    page,
    'a[href="/projects/wisteria-season"] [data-shared]',
  );
  const projectScroll = await activeScrollTop(page);
  await clickInActive(page, 'a[href="/projects/wisteria-season"]');
  if (!reduced)
    await expect(flight, "the band's image is flying").toHaveCount(1);
  await expectSettled(page, { path: "/projects/wisteria-season" });

  // 3. Back: the project returns where it was left; the hero flies back into the band
  await page.goBack();
  if (!reduced) await expect(flight, "the hero flies back").toHaveCount(1);
  await expectSettled(page, { path: "/projects/cobbled-hours" });
  expect(Math.abs((await activeScrollTop(page)) - projectScroll)).toBeLessThan(
    4,
  );

  // 4. Back again: home returns at the card
  await page.goBack();
  await expectSettled(page, { path: "/" });
  expect(Math.abs((await activeScrollTop(page)) - homeScroll)).toBeLessThan(4);
});

test("leaving a project with no shared pair on screen lifts instead of flying", async ({
  page,
}) => {
  await openFirstPage(page, "/projects/red-line");
  // At the top of a project the next band is off screen: no flight, a lift
  await clickInActive(page, 'a[href="/projects"]');
  await expect(page.locator("[data-shared-flight]")).toHaveCount(0);
  await expectSettled(page, { path: "/projects" });
});

test("a flight cut off by Back leaves no copy behind", async ({
  page,
}, testInfo) => {
  test.skip(isReducedMotion(testInfo), "no flights under reduced motion");
  const flight = page.locator("[data-shared-flight]");

  await openFirstPage(page, "/");
  await scrollActiveTo(page, '[data-shared="project-cobbled-hours"]');
  await clickInActive(page, 'a[href="/projects/cobbled-hours"]');
  await expect(flight, "the card's image is flying").toHaveCount(1);

  // Mid-flight: the copy is removed and both ends are shown again
  await page.goBack();
  await expectSettled(page, { path: "/" });
});

test("a flight starts with the image where the card shows it (parallax included)", async ({
  page,
}, testInfo) => {
  test.skip(isReducedMotion(testInfo), "no flights under reduced motion");

  await openFirstPage(page, "/");
  await scrollActiveTo(page, '[data-shared="project-cobbled-hours"]');

  const start = await page.evaluate(
    () =>
      new Promise<Record<"card" | "copy", Record<string, number>>>(
        (resolve) => {
          // Plain numbers: a DOMRect doesn't survive the trip back
          const box = (element: Element) => {
            const { x, y, width, height } = element.getBoundingClientRect();
            return { x, y, width, height };
          };
          const card = document.querySelector(
            '[data-stage=active] [data-shared="project-cobbled-hours"] img',
          )!;

          // The copy's first position, and the card's at that same moment
          // (its reveal zoom may still be settling): measured as the copy
          // is added to the page, before the flight has moved it
          new MutationObserver((_, observer) => {
            const copy = document.querySelector("[data-shared-flight] img");
            if (!copy) return;
            observer.disconnect();
            resolve({ card: box(card), copy: box(copy) });
          }).observe(document.body, { childList: true });

          document
            .querySelector<HTMLElement>(
              '[data-stage=active] a[href="/projects/cobbled-hours"]',
            )!
            .click();
        },
      ),
  );

  // The card's image as its parallax shows it (shifted, scaled): the copy
  // starts exactly there
  for (const key of ["x", "y", "width", "height"] as const) {
    expect(Math.abs(start.copy[key] - start.card[key]), key).toBeLessThan(1);
  }
  await expectSettled(page, { path: "/projects/cobbled-hours" });
});

test("rapid navigation always ends on one clean page", async ({ page }) => {
  await openFirstPage(page, "/");
  const spam = page.getByRole("button", { name: /^Spam/ });
  await spam.click();
  // The debug panel jumps to random pages 150ms apart, then the button resets
  await expect(spam).toHaveText(/^Spamming/);
  await expect(spam).toHaveText(/^Spam \d+ pages$/, { timeout: 15_000 });
  const path = await finalPath(page);
  await expectSettled(page, { path, timeout: 15_000 });
});
