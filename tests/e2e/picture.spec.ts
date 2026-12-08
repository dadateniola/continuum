// Picture (recipes/picture), on the temporary lab page (/picture-lab): the
// placeholder covering an image until it loads, images fading in by
// themselves when there's no placeholder, missing and failed images,
// parallax (per Picture and from PictureConfig) and the scroll reveal.

import type { Page } from "@playwright/test";
import {
  test,
  expect,
  expectSettled,
  openFirstPage,
  scrollActiveTo,
  isReducedMotion,
} from "./helpers";

// The lab's broken images: the browser logs their 404
test.use({ allowedConsole: [/Failed to load resource/] });

/** What one lab example's Picture looks like right now. */
const picture = (page: Page, id: string) =>
  page.evaluate((id) => {
    const frame = document.querySelector<HTMLElement>(
      `[data-stage=active] [data-lab="${id}"] [data-picture]`,
    )!;
    const img = frame.querySelector("img");
    const placeholder = frame.querySelector("[data-picture-placeholder]");
    const media = frame.querySelector("[data-picture-media]");
    const status = frame.querySelector("[data-picture-status]");

    return {
      phase: frame.dataset.phase,
      image: img ? Number(getComputedStyle(img).opacity) : null,
      imageVisible: img ? getComputedStyle(img).visibility === "visible" : null,
      placeholder: placeholder
        ? Number(getComputedStyle(placeholder).opacity)
        : null,
      status: status?.textContent ?? null,
      moved: media ? getComputedStyle(media).transform !== "none" : null,
      clip: getComputedStyle(frame).clipPath,
      role: frame.getAttribute("role"),
      label: frame.getAttribute("aria-label"),
    };
  }, id);

const LAB = "/picture-lab";

test("a preloaded hero is never transparent: its placeholder fades away", async ({
  page,
}) => {
  await openFirstPage(page, LAB);
  await expect
    .poll(() => picture(page, "hero"))
    .toMatchObject({ phase: "loaded", image: 1, placeholder: 0 });
});

test("a slow image stays covered while it loads, then the cover fades", async ({
  page,
}) => {
  await openFirstPage(page, LAB);
  // New URLs for the slow images (served 2.5s late), then go and look
  await page.locator("[data-stage=active] [data-lab-reload]").click();
  await scrollActiveTo(page, '[data-lab="slow-placeholder"]');

  // Loading: the image is opaque underneath, the placeholder covers it
  expect(await picture(page, "slow-placeholder")).toMatchObject({
    phase: "loading",
    image: 1,
    placeholder: 1,
  });
  // Without a placeholder, the image itself waits transparent
  expect(await picture(page, "slow-self-fade")).toMatchObject({
    phase: "loading",
    image: 0,
    placeholder: null,
  });
  expect(await picture(page, "slow-bare")).toMatchObject({
    phase: "loading",
    image: 0,
    placeholder: null,
    status: null,
  });

  // Loaded: cover gone, images in
  const loaded = { timeout: 10_000 };
  await expect
    .poll(() => picture(page, "slow-placeholder"), loaded)
    .toMatchObject({ phase: "loaded", image: 1, placeholder: 0 });
  await expect
    .poll(() => picture(page, "slow-self-fade"), loaded)
    .toMatchObject({ phase: "loaded", image: 1 });
  await expect
    .poll(() => picture(page, "slow-no-fade"), loaded)
    .toMatchObject({ phase: "loaded", placeholder: 0 });
  await expect
    .poll(() => picture(page, "slow-bare"), loaded)
    .toMatchObject({ phase: "loaded", image: 1 });
});

test("missing and failed images show their state, or nothing", async ({
  page,
}) => {
  await openFirstPage(page, LAB);
  await scrollActiveTo(page, '[data-lab="empty"]');

  // No src, with alt: an empty frame that stands in for the image
  expect(await picture(page, "empty")).toMatchObject({
    phase: "empty",
    status: "No image",
    role: "img",
    label: "Portrait of the founder",
  });
  expect(await picture(page, "empty-label")).toMatchObject({
    phase: "empty",
    status: "Photo coming soon",
  });

  // Failed: the error label, never the browser's broken-image icon
  await expect
    .poll(() => picture(page, "error"))
    .toMatchObject({
      phase: "error",
      status: "Image unavailable",
      imageVisible: false,
    });
  await expect
    .poll(() => picture(page, "error-icon"))
    .toMatchObject({ phase: "error", status: "" });
  await expect
    .poll(() => picture(page, "error-bare"))
    .toMatchObject({
      phase: "error",
      status: null,
      placeholder: null,
      imageVisible: false,
    });
});

test("parallax runs only where asked, or where PictureConfig turns it on", async ({
  page,
}, testInfo) => {
  // Reduced motion: nothing moves anywhere
  const on = !isReducedMotion(testInfo);
  await openFirstPage(page, LAB);

  await scrollActiveTo(page, '[data-lab="parallax-inner"]');
  expect((await picture(page, "parallax-inner")).moved).toBe(on);
  expect((await picture(page, "parallax-shift")).moved).toBe(on);
  expect((await picture(page, "parallax-off")).moved).toBe(false);

  await scrollActiveTo(page, '[data-lab="config-on"]');
  expect((await picture(page, "config-on")).moved).toBe(on);
  expect((await picture(page, "config-off")).moved).toBe(false);
});

test("a reveal opens the frame once it comes on screen", async ({
  page,
}, testInfo) => {
  await openFirstPage(page, LAB);

  if (isReducedMotion(testInfo)) {
    // Shown as is
    expect((await picture(page, "reveal")).clip).toBe("none");
    return;
  }

  // Closed below the fold, open once scrolled to
  expect((await picture(page, "reveal")).clip).toContain("inset(100%");
  await scrollActiveTo(page, '[data-lab="reveal"]');
  await expect
    .poll(async () => (await picture(page, "reveal")).clip)
    .toMatch(/^inset\(0(%|px)?\)$|^none$/);
});

test("placeholder looks: a blurred preview, or a colour of its own", async ({
  page,
}) => {
  await openFirstPage(page, LAB);
  await page.locator("[data-stage=active] [data-lab-reload]").click();
  await scrollActiveTo(page, '[data-lab="slow-blur"]');

  const look = (id: string) =>
    page.evaluate((id) => {
      const cover = document.querySelector<HTMLElement>(
        `[data-stage=active] [data-lab="${id}"] [data-picture-placeholder]`,
      )!;
      const style = getComputedStyle(cover);
      return {
        kind: cover.dataset.picturePlaceholder,
        image: style.backgroundImage.startsWith('url("data:image'),
        color: style.backgroundColor,
        opacity: Number(style.opacity),
      };
    }, id);

  expect(await look("slow-blur")).toMatchObject({
    kind: "blur",
    image: true,
    opacity: 1,
  });
  expect(await look("slow-color")).toMatchObject({
    kind: "color",
    color: "rgb(138, 111, 77)",
    opacity: 1,
  });

  // Both fade away once their image is in
  await expect
    .poll(async () => (await look("slow-blur")).opacity, { timeout: 10_000 })
    .toBe(0);
  await expect
    .poll(async () => (await look("slow-color")).opacity, { timeout: 10_000 })
    .toBe(0);
});

test("fallbackSrc replaces a failed src, and onReady reports the load", async ({
  page,
}) => {
  await openFirstPage(page, LAB);
  await scrollActiveTo(page, '[data-lab="fallback"]');

  await expect
    .poll(() => picture(page, "fallback"))
    .toMatchObject({ phase: "loaded", status: null });
  const fallbackUrl = await page
    .locator('[data-stage=active] [data-lab="fallback"] img')
    .evaluate((img: HTMLImageElement) => img.currentSrc);
  expect(fallbackUrl).toContain("pexels-ozgomz");

  await expect(
    page.locator('[data-stage=active] [data-lab="ready"] figcaption'),
  ).toContainText("onReady: loaded");
});

test("sources show another image where their media query matches", async ({
  page,
}) => {
  const current = () =>
    page
      .locator('[data-stage=active] [data-lab="sources"] img')
      .evaluate((img: HTMLImageElement) => img.currentSrc);

  await openFirstPage(page, LAB);
  await scrollActiveTo(page, '[data-lab="sources"]');
  await expect.poll(current).toContain("pexels-efrem");

  // Under 768px: the portrait crop
  await page.setViewportSize({ width: 600, height: 900 });
  await scrollActiveTo(page, '[data-lab="sources"]');
  await expect.poll(current).toContain("pexels-lea-claisse");
});

test("hover zooms the image, from the frame or a group parent", async ({
  page,
}, testInfo) => {
  const scale = (id: string) =>
    page
      .locator(`[data-stage=active] [data-lab="${id}"] img`)
      .evaluate((img) => getComputedStyle(img).scale);
  // Reduced motion: no zoom
  const reduced = isReducedMotion(testInfo);

  await openFirstPage(page, LAB);
  await scrollActiveTo(page, '[data-lab="hover"]');

  await page
    .locator('[data-stage=active] [data-lab="hover"] [data-picture]')
    .hover();
  await expect.poll(() => scale("hover")).toBe(reduced ? "none" : "1.04");

  // Hovering the card's text, not the image: the card is the group
  await page.locator("[data-stage=active] [data-hover-card-title]").hover();
  await expect.poll(() => scale("hover-card")).toBe(reduced ? "none" : "1.08");
  await expect.poll(() => scale("hover")).toBe("none");
});

test("holdIntro: the first intro waits for the image to load", async ({
  page,
}, testInfo) => {
  // The lab can only add its held image after hydration (the server can't
  // read ?hold), so it relies on the loader still holding the gate by then.
  // Reduced motion has no loader. A real hero is in the server HTML and
  // takes its hold before the gate is checked.
  test.skip(isReducedMotion(testInfo), "the lab's hold needs the loader");

  // The lab adds a hero served 8s late, which holds the intro
  await page.goto(`${LAB}?hold=8000`);
  await expect(page.locator("[data-loader]")).toHaveCount(0, {
    timeout: 15_000,
  });

  const title = page.locator("[data-stage=active] [data-lab-title]");
  const opacity = () =>
    title.evaluate((el) => Number(getComputedStyle(el).opacity));

  // The loader has gone, but the intro still waits for the image
  expect((await picture(page, "hold")).phase).toBe("loading");
  expect(await opacity()).toBe(0);

  // Once it's in, the intro plays
  await expect
    .poll(() => picture(page, "hold"), { timeout: 15_000 })
    .toMatchObject({ phase: "loaded" });
  await expect.poll(opacity, { timeout: 5_000 }).toBeGreaterThan(0.9);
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
