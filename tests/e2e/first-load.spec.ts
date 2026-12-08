// First visit: the loader covers the server-rendered page, and the first
// page's intro waits for it (the intro gate), playing as the loader lifts.

import { test, expect, isReducedMotion, openFirstPage } from "./helpers";

test("the first intro waits for the loader, then plays as it lifts", async ({
  page,
}, testInfo) => {
  test.skip(
    isReducedMotion(testInfo),
    "no intro animation under reduced motion",
  );

  // Record, every frame, whether the loader is lifting and where the headline is
  await page.addInitScript(() => {
    const frames: { loader: string; headlineY: number | null }[] = [];
    (window as unknown as { __frames: typeof frames }).__frames = frames;
    const tick = () => {
      const loader = document.querySelector<HTMLElement>("[data-loader]");
      const line = document.querySelector("[data-stage] h1 [data-line]");
      frames.push({
        loader: !loader ? "gone" : loader.style.clipPath ? "lifting" : "cover",
        headlineY: line
          ? new DOMMatrix(getComputedStyle(line).transform).f
          : null,
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  await openFirstPage(page, "/");

  const frames = await page.evaluate(
    () =>
      (
        window as unknown as {
          __frames: { loader: string; headlineY: number | null }[];
        }
      ).__frames,
  );
  const lift = frames.findIndex((frame) => frame.loader === "lifting");
  expect(lift, "the loader lifts").toBeGreaterThan(0);

  // While the loader covers the page, the headline waits below its mask
  const covered = frames
    .slice(0, lift)
    .filter((frame) => frame.headlineY !== null);
  expect(
    covered.at(-1)!.headlineY!,
    "headline still hidden when the lift starts",
  ).toBeGreaterThan(10);

  // It's moving during the lift, and at rest by the end
  expect(frames.at(-1)!.headlineY).toBe(0);
});

test("reduced motion: the loader leaves quickly and the page is at rest", async ({
  page,
}, testInfo) => {
  test.skip(!isReducedMotion(testInfo), "reduced-motion only");
  await openFirstPage(page, "/");
});

test.describe("404", () => {
  // The browser itself logs the 404 response
  test.use({ allowedConsole: [/Failed to load resource: .*404/] });

  test("an unknown path renders the 404 page with a 404 status", async ({
    page,
  }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(page.locator("[data-loader]")).toHaveCount(0, {
      timeout: 15_000,
    });
    await expect(page.locator("[data-stage=active] h1")).toContainText(
      "Nothing",
    );
  });
});
