// Shared helpers for the browser tests.
//
// Every test gets a console guard: a page error, or a console error or
// warning, fails the test. And `expectSettled` checks the engine's promise
// after any navigation: one page left on screen, nothing half-done.

import {
  test as base,
  expect,
  type Page,
  type TestInfo,
} from "@playwright/test";

export { expect };

/**
 * Console messages that never fail a test:
 * - Next dev's LCP advice. Next tracks images by `src`, and the demo reuses
 *   a hero's image lazily elsewhere (menu thumbnails, grid cards, the wide
 *   image), which makes the eager hero look lazy. Dev only: production never
 *   logs it, and making every copy eager would defeat lazy loading.
 */
const ALWAYS_ALLOWED = [/was detected as the Largest Contentful Paint/];

export const test = base.extend<{
  /** Console messages a test expects (a 404's "Failed to load resource"). */
  allowedConsole: RegExp[];
  consoleGuard: void;
}>({
  allowedConsole: [[], { option: true }],
  consoleGuard: [
    async ({ page, allowedConsole }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (error) =>
        problems.push(`pageerror: ${error.message}`),
      );
      page.on("console", (message) => {
        if (message.type() !== "error" && message.type() !== "warning") return;
        const text = message.text();
        const allowed = [...ALWAYS_ALLOWED, ...allowedConsole];
        if (allowed.some((pattern) => pattern.test(text))) return;
        problems.push(`console.${message.type()}: ${text}`);
      });

      await use();

      expect(problems, "console errors or warnings").toEqual([]);
    },
    { auto: true },
  ],
});

/** True in the reduced-motion project (transitions become a short fade). */
export const isReducedMotion = (testInfo: TestInfo) =>
  testInfo.project.use.contextOptions?.reducedMotion === "reduce";

/** The page currently in use (not entering or leaving). */
export const activeStage = (page: Page) => page.locator("[data-stage=active]");

/**
 * First visit: open the page and wait until the loader has lifted and gone,
 * and the page has settled.
 */
export const openFirstPage = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator("[data-loader]")).toHaveCount(0, {
    timeout: 15_000,
  });
  await waitForHydration(page);
  await expectSettled(page, { path });
};

/**
 * After rapid navigation: the path the site ends on. Waits until the address
 * bar and the page on screen agree, and still agree a moment later: in dev,
 * the last navigation can still be compiling when the clicking stops.
 */
export const finalPath = async (page: Page, timeout = 15_000) => {
  const agreed = () =>
    page.evaluate(() => {
      const stage = document.querySelector("[data-stage=active]");
      return stage?.getAttribute("data-path") === location.pathname
        ? location.pathname
        : null;
    });

  let path: string | null = null;
  await expect
    .poll(
      async () => {
        const now = await agreed();
        if (!now) return false;
        await page.waitForTimeout(1_000);
        path = await agreed();
        return path === now;
      },
      { timeout },
    )
    .toBe(true);
  return path!;
};

/**
 * Waits until React has hydrated the active page, so its effects (GSAP,
 * scroll triggers) exist. The server's HTML already looks settled before
 * that; without a loader to wait for, a test could act too early.
 */
export const waitForHydration = async (page: Page) => {
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const stage = document.querySelector("[data-stage=active]");
          return Boolean(
            stage &&
            Object.keys(stage).some((key) => key.startsWith("__react")),
          );
        }),
      { timeout: 30_000 },
    )
    .toBe(true);
  // Effects run after the commit that hydrates: give them a frame
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(resolve)),
  );
};

/**
 * Scrolls the active page until `selector` sits about 150px from the top,
 * then waits for smooth scrolling to come to rest.
 */
export const scrollActiveTo = async (page: Page, selector: string) => {
  await page.evaluate((selector) => {
    const stage = document.querySelector("[data-stage=active]")!;
    const scroller = stage.querySelector<HTMLElement>("[data-scroller]")!;
    const target = stage.querySelector(selector)!;
    scroller.scrollTop += target.getBoundingClientRect().top - 150;
  }, selector);
  await waitForScrollRest(page);
};

/** Waits until the active page's scroll position stops changing. */
export const waitForScrollRest = async (page: Page) => {
  let last = -1;
  await expect
    .poll(
      async () => {
        const top = await activeScrollTop(page);
        const still = top === last;
        last = top;
        return still;
      },
      { intervals: [150], timeout: 5_000 },
    )
    .toBe(true);
};

export const activeScrollTop = (page: Page) =>
  page.evaluate(() =>
    Math.round(
      document.querySelector("[data-stage=active] [data-scroller]")!.scrollTop,
    ),
  );

/** Clicks an element inside the active page (DOM click: no pointer travel). */
export const clickInActive = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    const stage = document.querySelector("[data-stage=active]")!;
    stage.querySelector<HTMLElement>(selector)!.click();
  }, selector);

/** Everything the engine promises once a navigation has finished. */
const settledState = (page: Page) =>
  page.evaluate(() => {
    const stages = [...document.querySelectorAll<HTMLElement>("[data-stage]")];
    const active = document.querySelector<HTMLElement>("[data-stage=active]");
    const viewport = document.querySelector("[data-viewport]");

    // Inline styles a transition, flight or panel could leave behind
    const watched = [
      viewport,
      viewport?.querySelector(":scope > [data-layer]"),
      ...stages,
      ...document.querySelectorAll("[data-stage] > [data-layer]"),
      ...document.querySelectorAll("[data-scroller]"),
    ];
    const leftover = watched
      .map((element) => element?.getAttribute("style"))
      .filter(Boolean);

    const title = active?.querySelector("h1 [data-line]");
    const titleTransform = title ? getComputedStyle(title).transform : "none";

    return {
      stages: stages.length,
      path: active?.dataset.path ?? null,
      flights: document.querySelectorAll("[data-shared-flight]").length,
      leftover,
      hiddenShared: active
        ? [...active.querySelectorAll("[data-shared]")].filter(
            (element) => getComputedStyle(element).visibility === "hidden",
          ).length
        : 0,
      titleAtRest:
        titleTransform === "none" ||
        titleTransform === "matrix(1, 0, 0, 1, 0, 0)",
    };
  });

/**
 * Waits for the navigation to finish, then checks the result is clean: one
 * page, the right path, no shared-element copies, no inline styles left on
 * the viewport, stages, layers or scrollers, nothing hidden, the title at rest.
 */
export const expectSettled = async (
  page: Page,
  { path, timeout = 10_000 }: { path: string; timeout?: number },
) => {
  await expect
    .poll(() => settledState(page), { timeout })
    .toEqual({
      stages: 1,
      path,
      flights: 0,
      leftover: [],
      hiddenShared: 0,
      titleAtRest: true,
    });
};
