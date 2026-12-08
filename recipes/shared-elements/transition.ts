// A transition that flies a shared element when the two pages have one on
// screen (a card's image into the hero), and falls back to another transition
// when they don't. Name it in site/transitions.ts and pick it for the pages
// that share elements (a route's `transition`, or `resolveTransition`).

// Types
import type { PageTransition } from "@/transition";
import type { FlightOptions } from "./shared";

// Imports
import { gsap } from "@/lib/gsap";
import { defineTransition } from "@/transition";
import { lift } from "@/transition/presets";
import { findSharedPair, flyShared } from "./shared";

type SharedTransitionOptions = {
  /** Runs when there's no pair on screen. Default: the lift preset. */
  fallback?: PageTransition;
  /** The flight's timing and layering. */
  flight?: FlightOptions;
};

/**
 * With a pair: the image flies into its place on the new page, above
 * everything, while the new page fades in under it. Back runs it the other
 * way, on the restored scroll position. Without one: `fallback`.
 *
 * @example
 * // site/transitions.ts
 * export const transitions = defineTransitions(stage, {
 *   shared: sharedTransition(),
 * });
 */
export const sharedTransition = ({
  fallback = lift,
  flight = { duration: 1.2 },
}: SharedTransitionOptions = {}) =>
  defineTransition({
    enter: (els, ctx) => {
      // Before the stage moves: the pair is measured where it is now
      const pair = findSharedPair(els);
      if (!pair) return fallback.enter(els, ctx);

      return gsap
        .timeline()
        .add(flyShared(pair, ctx, flight), 0)
        .fromTo(
          els.stage,
          { opacity: 0 },
          { opacity: 1, duration: 0.7, ease: "power2.inOut" },
          0.3,
        );
    },
    // The new page's intro starts as the image is landing
    reveal: 0.7,
    // Cut off: finish what the fallback started, and fade fully in. (The
    // flight itself is dropped by flyShared.)
    interrupt: (els, ctx) => {
      const timeline = gsap.timeline();
      const tidyFallback = fallback.interrupt?.(els, ctx);
      if (tidyFallback) timeline.add(tidyFallback, 0);

      return timeline.to(
        els.stage,
        { opacity: 1, duration: 0.6, ease: "power2.out" },
        0,
      );
    },
    // The old page barely moves (the image is leaving it), and darkens if
    // the stage has an `overlay` layer
    exit: ({ stage, scroller, layers }, { direction }) => {
      const overlay = (layers as Partial<Record<string, HTMLElement>>).overlay;
      const timeline = gsap
        .timeline({ defaults: { duration: 1.2, ease: "expo.inOut" } })
        .to(stage, { xPercent: 0, yPercent: 0, scale: 1, rotate: 0 }, 0)
        .to(scroller, { yPercent: -6 * direction }, 0);

      if (overlay) timeline.to(overlay, { opacity: 0.45 }, 0);
      return timeline;
    },
  });
