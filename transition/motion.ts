// Reduced motion, in one place. The engine checks it on every navigation (so
// changing the OS setting takes effect without a reload) and swaps the
// resolved transition for the site's `reducedMotion` one, or this crossfade.

// Types
import type { PageTransition } from "./types";
import type { ResolvedSite } from "./core/site";

// Imports
import { gsap } from "@/lib/gsap";

/** Name the engine stores when it falls back to the built-in crossfade. */
export const REDUCED_MOTION = "reducedMotion";

/** The visitor's OS / browser asks for less motion. False on the server. */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Built-in fallback: the new page fades in over the old one, nothing moves.
 * The old page just waits underneath (no exit) and is removed once the new
 * one is in.
 */
export const crossfade: PageTransition = {
  enter: ({ stage }) =>
    gsap.fromTo(
      stage,
      { opacity: 0 },
      { opacity: 1, duration: 0.25, ease: "power1.out" },
    ),
  // Cut off half faded: finish fading in under whatever comes next.
  interrupt: ({ stage }) =>
    gsap.to(stage, { opacity: 1, duration: 0.15, ease: "power1.out" }),
};

/**
 * The transition object for a stored name: the site's, the built-in
 * crossfade, or the site's default if the name is unknown.
 */
export const getTransition = (site: ResolvedSite, name: string) =>
  site.transitions[name] ??
  (name === REDUCED_MOTION ? crossfade : undefined) ??
  site.transitions[site.defaultTransition];
