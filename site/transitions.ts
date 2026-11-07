// Every page transition the site can use. Add one here, then pick it per
// route (routes.tsx → `transition`), per group (`defineGroup`), or per pair
// (index.ts → resolveTransition).
//
// Each transition receives the stage's elements:
//   { stage, scroller, content, layers, q }
// `q(".title")` selects inside this stage only. Several stages are mounted at
// once, so never use global selectors. `exit` must use to() (never fromTo())
// so it can continue from a half-finished enter.
//
// Interruptions: a page cut off mid-enter leaves through whichever transition
// the NEW navigation uses, which may not know what its enter animated. So:
// - exits settle position (yPercent: 0, scale: 1…) before leaving;
// - movement of what's on screen uses the scroller (always screen-sized), not
//   the content (which can be much taller).

// Types
import type { TransitionContext } from "@/transition";

// Imports
import { stage } from "./stage";
import { routes } from "./routes";
import { gsap } from "@/lib/gsap";
import { defineTransitions } from "@/transition";
import { matchRoute } from "@/transition/routing";

// Helpers
const seconds = (s: number) =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : s;

// Return types are spelled out: routes.tsx is typed with TransitionName,
// which is inferred from this file, so inference would loop.

/** A path's position in routes.tsx (unknown paths count as last). */
const pageIndex = (path: string | null): number => {
  if (!path) return -1;
  const match = matchRoute(routes, path);
  return match ? routes.indexOf(match.route) : routes.length;
};

/** +1 moving further down the route list (or between pages of one route), -1 going back up. */
const direction = ({ from, to }: TransitionContext): 1 | -1 =>
  pageIndex(to) >= pageIndex(from) ? 1 : -1;

// Last pointer-down, so radial effects can start where the user clicked.
let lastPointer: { x: number; y: number; time: number } | null = null;

if (typeof window !== "undefined") {
  window.addEventListener(
    "pointerdown",
    (event) => {
      lastPointer = { x: event.clientX, y: event.clientY, time: performance.now() };
    },
    { capture: true, passive: true },
  );
}

/** Where the navigation started: the recent click, else the screen centre (Back/Forward, keyboard). */
const clickPoint = () =>
  lastPointer && performance.now() - lastPointer.time < 2000
    ? lastPointer
    : { x: window.innerWidth / 2, y: window.innerHeight / 2 };

export const transitions = defineTransitions(stage, {
  // New page slides up from the bottom; old page scales back and darkens
  // underneath (overlay layer, see stage.tsx).
  slide: {
    enter: ({ stage }) =>
      gsap.fromTo(
        stage,
        { yPercent: 100 },
        { yPercent: 0, duration: seconds(1), ease: "expo.inOut" },
      ),
    exit: ({ stage, layers }) =>
      gsap
        .timeline({ defaults: { duration: seconds(1), ease: "expo.inOut" } })
        .to(stage, { scale: 0.9, yPercent: 0 }, 0)
        .to(layers.overlay, { opacity: 0.6 }, 0),
  },

  // Family 2 — overlap: the new page covers the old one ---------------------

  // Like slide, but the old page's view drifts up slower (parallax) instead
  // of scaling back.
  parallax: {
    enter: ({ stage }) =>
      gsap.fromTo(
        stage,
        { yPercent: 100 },
        { yPercent: 0, duration: seconds(1.1), ease: "expo.inOut" },
      ),
    exit: ({ stage, scroller, layers }) =>
      gsap
        .timeline({ defaults: { duration: seconds(1.1), ease: "expo.inOut" } })
        .to(stage, { yPercent: 0, scale: 1 }, 0)
        .to(scroller, { yPercent: -25 }, 0)
        .to(layers.overlay, { opacity: 0.6 }, 0),
  },

  // The new page pushes the old one up and out: both move up together, as
  // one block. A half-entered page cut off mid-way keeps moving up and out.
  push: {
    enter: ({ stage }) =>
      gsap.fromTo(
        stage,
        { yPercent: 100 },
        { yPercent: 0, duration: seconds(1), ease: "expo.inOut" },
      ),
    exit: ({ stage, layers }) =>
      gsap
        .timeline({ defaults: { duration: seconds(1), ease: "expo.inOut" } })
        .to(stage, { yPercent: -100, scale: 1 }, 0)
        .to(layers.overlay, { opacity: 0.4 }, 0),
  },

  // The new page opens from a line across the middle of the screen, growing
  // up and down to full height. The old page doesn't move; it's covered.
  split: {
    enter: ({ stage }) =>
      gsap.fromTo(
        stage,
        { clipPath: "inset(50% 0% 50% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: seconds(1), ease: "expo.inOut" },
      ),
    // Nothing to animate: an empty timeline keeps the exit contract.
    exit: () => gsap.timeline(),
  },

  // The new page grows from a circle where the user clicked (screen centre
  // for Back/Forward). New page on top; the "radial reveal" version, a hole
  // in the old page, needs the engine's stacking order (planned).
  radialCover: {
    enter: ({ stage }) => {
      const { x, y } = clickPoint();
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      return gsap.fromTo(
        stage,
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        {
          clipPath: `circle(${radius}px at ${x}px ${y}px)`,
          duration: seconds(1.1),
          ease: "power3.inOut",
        },
      );
    },
    exit: ({ stage, layers }) =>
      gsap
        .timeline({ defaults: { duration: seconds(1.1), ease: "power3.inOut" } })
        .to(stage, { yPercent: 0, scale: 0.95 }, 0)
        .to(layers.overlay, { opacity: 0.5 }, 0),
  },

  // Family 4 — in sync: both pages move as one ------------------------------

  // Slider: the old page zooms out, both slide sideways, the new page zooms
  // back in. Direction follows page order in routes.tsx.
  slider: {
    enter: ({ stage }, ctx) => {
      const d = direction(ctx);

      return gsap
        .timeline({ defaults: { ease: "power3.inOut" } })
        .fromTo(
          stage,
          { xPercent: 110 * d, scale: 0.8 },
          { xPercent: 0, duration: seconds(0.7) },
          seconds(0.35),
        )
        .to(stage, { scale: 1, duration: seconds(0.4) }, seconds(1));
    },
    exit: ({ stage, layers }, ctx) => {
      const d = direction(ctx);

      return gsap
        .timeline({ defaults: { ease: "power3.inOut" } })
        .to(stage, { yPercent: 0, scale: 0.8, duration: seconds(0.4) }, 0)
        .to(stage, { xPercent: -110 * d, duration: seconds(0.7) }, seconds(0.35))
        .to(layers.overlay, { opacity: 0.3, duration: seconds(0.7) }, seconds(0.35));
    },
  },
});

export type TransitionName = keyof typeof transitions;

/** Every transition name, for pickers (debug panel). */
export const TRANSITION_NAMES = Object.keys(transitions) as TransitionName[];
