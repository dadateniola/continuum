// Shared elements: one element that seems to travel from the page being left
// to the page coming in (a card's image growing into a hero). Pages mark both
// ends with the same id; a transition finds the pair and flies a copy of the
// image between them, above everything, while the pages do their own thing.
//
// Built only on the engine's public API: `els.previous` (the page being left)
// and `ctx.onEnd` (drop the flight if the enter stops early).

// Types
import type { EnterContext, StageElements } from "@/transition";

// Imports
import { gsap } from "@/lib/gsap";

/**
 * Marks an element as one end of a shared element. Give the matching element
 * on the other page the same id. Ids must be unique within a page.
 *
 * @example
 * <div {...shared(`project-${slug}`)}><img … /></div>
 */
export const shared = (id: string) => ({ "data-shared": id });

export type SharedPair = {
  id: string;
  /** On the page being left. */
  from: HTMLElement;
  /** On the page coming in. */
  to: HTMLElement;
};

/** Share of an element's area that's on screen (0–1). */
const visibleShare = (rect: DOMRect) => {
  const width =
    Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0);
  const height =
    Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
  if (width <= 0 || height <= 0 || rect.width === 0 || rect.height === 0) {
    return 0;
  }
  return (width * height) / (rect.width * rect.height);
};

/**
 * The shared element pair for this navigation, if there is one worth
 * flying: both ends exist and are at least `minVisible` on screen (a card
 * scrolled out of view shouldn't fly in from nowhere). Call it at the start
 * of `enter`, before moving the stage. Null when the viewport is moved (a
 * menu still open): the positions are about to change under the flight.
 */
export const findSharedPair = (
  els: StageElements,
  { minVisible = 0.25 }: { minVisible?: number } = {},
): SharedPair | null => {
  const { previous, content, viewport } = els;
  if (!previous) return null;

  const transform = getComputedStyle(viewport.element).transform;
  if (transform && transform !== "none") return null;

  for (const to of content.querySelectorAll<HTMLElement>("[data-shared]")) {
    const id = to.dataset.shared!;
    const from = previous.querySelector<HTMLElement>(
      `[data-shared="${CSS.escape(id)}"]`,
    );
    if (!from) continue;

    const fromRect = from.getBoundingClientRect();
    const toRect = to.getBoundingClientRect();
    if (
      visibleShare(fromRect) >= minVisible &&
      visibleShare(toRect) >= minVisible
    ) {
      return { id, from, to };
    }
  }

  return null;
};

/** Resolves when the image has loaded (or failed), at most after `timeout`. */
const whenLoaded = (img: HTMLImageElement | null, timeout: number) =>
  new Promise<void>((resolve) => {
    if (!img || (img.complete && img.naturalWidth > 0)) return resolve();
    const done = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, timeout);
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  });

/**
 * Where an end's image sits inside its frame, in % of the frame: the whole
 * frame, unless something moved or scaled it (parallax, a zoom). The copy
 * starts and lands with the image where each end shows it, so nothing jumps.
 */
const imageBox = (img: HTMLImageElement | null, frame: DOMRect) => {
  if (!img || !frame.width || !frame.height) {
    return { left: 0, top: 0, width: 100, height: 100 };
  }
  const rect = img.getBoundingClientRect();
  return {
    left: ((rect.left - frame.left) / frame.width) * 100,
    top: ((rect.top - frame.top) / frame.height) * 100,
    width: (rect.width / frame.width) * 100,
    height: (rect.height / frame.height) * 100,
  };
};

/** A box from imageBox as GSAP values (percentages of the copy). */
const percent = (box: ReturnType<typeof imageBox>) => ({
  left: `${box.left}%`,
  top: `${box.top}%`,
  width: `${box.width}%`,
  height: `${box.height}%`,
});

export type FlightOptions = {
  duration?: number;
  ease?: string;
  /** Above the navbar and screen layers by default. */
  zIndex?: number;
  /** Longest wait for the destination image before handing over (ms). */
  loadTimeout?: number;
};

/**
 * Flies a copy of the pair's image from one end to the other: a fixed box
 * above everything, resized from the first element's rect to the second's,
 * with the image covering it (so different aspect ratios never stretch).
 * Both ends are hidden meanwhile. At the end it waits (paused) for the
 * destination image to load, then fades the copy away over it.
 *
 * Returns a timeline for `enter` to include: the page counts as entered once
 * the hand-over is done. Marks the destination `data-shared-arrival`, so
 * scroll reveals can leave it alone. Pass the enter's `ctx`: if the enter is
 * cut off or undone, the copy is removed and both ends shown again.
 */
export const flyShared = (
  pair: SharedPair,
  { onEnd }: Pick<EnterContext, "onEnd">,
  {
    duration = 1.1,
    ease = "expo.inOut",
    zIndex = 50,
    loadTimeout = 1500,
  }: FlightOptions = {},
) => {
  const { from, to } = pair;
  const fromRect = from.getBoundingClientRect();
  const toRect = to.getBoundingClientRect();
  const fromImg = from.querySelector("img");
  const toImg = to.querySelector("img");
  const fromBox = imageBox(fromImg, fromRect);
  const toBox = imageBox(toImg, toRect);

  // The copy: a box the size of `from`, with the image already loaded there
  const clone = document.createElement("div");
  clone.setAttribute("data-shared-flight", pair.id);
  clone.setAttribute("aria-hidden", "true");
  Object.assign(clone.style, {
    position: "fixed",
    left: "0px",
    top: "0px",
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: String(zIndex),
    borderRadius: getComputedStyle(to).borderRadius,
    backgroundColor: getComputedStyle(from).backgroundColor,
  });

  // The image inside the copy, placed (and later moved) like each end's
  const cloneImg = fromImg ? document.createElement("img") : null;
  if (fromImg && cloneImg) {
    cloneImg.src = fromImg.currentSrc || fromImg.src;
    cloneImg.alt = "";
    Object.assign(cloneImg.style, {
      position: "absolute",
      maxWidth: "none",
      objectFit: "cover",
      objectPosition: getComputedStyle(toImg ?? fromImg).objectPosition,
      display: "block",
    });
    clone.append(cloneImg);
  }

  to.dataset.sharedArrival = "true";
  document.body.append(clone);

  let alive = true;
  const cleanup = () => {
    if (!alive) return;
    alive = false;
    clone.remove();
    gsap.set([from, to], { clearProps: "visibility" });
  };
  // The enter stopping, for any reason, ends the flight (a no-op once landed)
  onEnd(cleanup);

  const timeline = gsap.timeline();

  /** The whole enter animation this flight is part of (paused while waiting). */
  const root = () => {
    let anim: gsap.core.Animation = timeline;
    while (anim.parent && anim.parent !== gsap.globalTimeline) {
      anim = anim.parent;
    }
    return anim;
  };

  timeline.set([from, to], { visibility: "hidden" }, 0).fromTo(
    clone,
    {
      x: fromRect.left,
      y: fromRect.top,
      width: fromRect.width,
      height: fromRect.height,
    },
    {
      x: toRect.left,
      y: toRect.top,
      width: toRect.width,
      height: toRect.height,
      duration,
      ease,
      immediateRender: true,
    },
    0,
  );

  // The image inside, from where it sits in one end to where it sits in the
  // other (the same as the box when nothing moves them)
  if (cloneImg) {
    timeline.fromTo(
      cloneImg,
      percent(fromBox),
      { ...percent(toBox), duration, ease, immediateRender: true },
      0,
    );
  }

  timeline
    // Landed: hold the whole enter until the real image is there
    .add(() => {
      if (toImg && toImg.complete && toImg.naturalWidth > 0) return;
      const enter = root();
      enter.pause();
      whenLoaded(toImg, loadTimeout).then(() => {
        if (alive) enter.resume();
      });
    })
    .set(to, { clearProps: "visibility" })
    .to(clone, { opacity: 0, duration: 0.25, ease: "power1.out" })
    .add(cleanup);

  return timeline;
};
