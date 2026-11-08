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
// - every exit includes `settle()`, which puts a half-entered page back in
//   place as it leaves (a no-op for a page that had fully entered). Clips
//   aren't reset: GSAP can't blend circle() into inset(); that's for the
//   planned interrupt hook;
// - movement of what's on screen uses the scroller (always screen-sized), not
//   the content (which can be much taller).

// Types
import type { TransitionContext } from "@/transition";

// Imports
import { stage } from "./stage";
import { gsap } from "@/lib/gsap";
import { defineTransitions } from "@/transition";

// Helpers
const seconds = (s: number) =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : s;

// Last pointer-down, so radial effects can start where the user clicked.
let lastPointer: { x: number; y: number; time: number } | null = null;

if (typeof window !== "undefined") {
  window.addEventListener(
    "pointerdown",
    (event) => {
      lastPointer = {
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
      };
    },
    { capture: true, passive: true },
  );
}

/**
 * Where the navigation started: the recent click, else the screen centre
 * (Back/Forward, keyboard). A mouse's back button fires pointerdown too, so
 * Back/Forward ignores the last click.
 */
const clickPoint = ({ traverse }: TransitionContext) =>
  !traverse && lastPointer && performance.now() - lastPointer.time < 2000
    ? lastPointer
    : { x: window.innerWidth / 2, y: window.innerHeight / 2 };

/**
 * Resting transform values. Spread into every exit's stage tween (override
 * what the exit animates): a page cut off mid-enter is put back in place as it
 * leaves; a page that had fully entered is already there, so nothing moves.
 */
const settle = (overrides: gsap.TweenVars = {}): gsap.TweenVars => ({
  xPercent: 0,
  yPercent: 0,
  scale: 1,
  rotate: 0,
  ...overrides,
});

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
        .to(stage, settle({ scale: 0.9 }), 0)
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
        .to(stage, settle(), 0)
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
        .to(stage, settle({ yPercent: -100 }), 0)
        .to(layers.overlay, { opacity: 0.4 }, 0),
  },

  // The new page opens from a line across the middle of the screen, growing
  // up and down to full height. The old page doesn't move; it's covered.
  split: {
    enter: ({ stage }) =>
      gsap.fromTo(
        stage,
        { clipPath: "inset(50% 0% 50% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: seconds(1),
          ease: "expo.inOut",
        },
      ),
    // Nothing moves for a page that had fully entered; settle() only puts a
    // half-entered page back in place while it's covered.
    exit: ({ stage }) =>
      gsap.to(stage, settle({ duration: seconds(1), ease: "expo.inOut" })),
  },

  // The new page grows from a circle where the user clicked (screen centre
  // for Back/Forward). New page on top; `radialReveal` is the version with
  // the old page on top.
  radialCover: {
    enter: ({ stage }, ctx) => {
      const { x, y } = clickPoint(ctx);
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
        .timeline({
          defaults: { duration: seconds(1.1), ease: "power3.inOut" },
        })
        .to(stage, settle({ scale: 0.95 }), 0)
        .to(layers.overlay, { opacity: 0.5 }, 0),
  },

  // Family 3 — reveal: the old page stays on top and uncovers the new one ---
  // `order: "under"` puts the new page directly beneath the old one. The old
  // page is removed when its exit finishes, so these exits don't call done().

  // The old page swipes off to the right like a card, tilting from its
  // bottom-right corner and speeding up. The new page waits underneath,
  // scaling up as its overlay lifts.
  cardSwipe: {
    order: "under",
    enter: ({ stage, layers }) =>
      gsap
        .timeline({ defaults: { duration: seconds(1), ease: "power3.out" } })
        .fromTo(stage, { scale: 0.92 }, { scale: 1 }, seconds(0.2))
        .fromTo(layers.overlay, { opacity: 0.6 }, { opacity: 0 }, seconds(0.2)),
    exit: ({ stage }) =>
      gsap
        .timeline()
        .set(stage, { transformOrigin: "100% 100%" })
        .to(
          stage,
          settle({
            xPercent: 120,
            rotate: 8,
            duration: seconds(0.9),
            ease: "power2.in",
          }),
        ),
  },

  // A hole opens in the old page where the user clicked (screen centre for
  // Back/Forward) and grows until the old page is gone. The reveal version
  // of radialCover: same circle, old page on top.
  radialReveal: {
    order: "under",
    enter: ({ stage }) =>
      gsap.fromTo(
        stage,
        { scale: 1.1 },
        { scale: 1, duration: seconds(1.1), ease: "power3.inOut" },
      ),
    exit: ({ stage }, ctx) => {
      const { x, y } = clickPoint(ctx);
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );
      // The hole is a mask: transparent inside the circle, solid outside.
      const hole = `radial-gradient(circle at ${x}px ${y}px, transparent var(--hole), #000 calc(var(--hole) + 1px))`;

      return gsap
        .timeline({
          defaults: { duration: seconds(1.1), ease: "power3.inOut" },
        })
        .set(stage, { "--hole": "0px", maskImage: hole, WebkitMaskImage: hole })
        .to(stage, settle(), 0)
        .to(stage, { "--hole": `${radius}px` }, 0);
    },
  },

  // Exo Ape's menu: the old page's view tilts back and lifts while its clip
  // closes upwards, uncovering the new page, which rises out of a tilt.
  tilt: {
    order: "under",
    enter: ({ stage }) =>
      gsap.fromTo(
        stage,
        { yPercent: 15, rotate: 7, scale: 1.3, transformOrigin: "0% 100%" },
        {
          yPercent: 0,
          rotate: 0,
          scale: 1,
          duration: seconds(1.2),
          ease: "expo.inOut",
        },
      ),
    exit: ({ stage, scroller }) =>
      gsap
        .timeline({ defaults: { duration: seconds(1.2), ease: "expo.inOut" } })
        // Start from the clip a split / tilt left behind, else full screen.
        .set(stage, {
          clipPath: stage.style.clipPath.startsWith("inset")
            ? stage.style.clipPath
            : "inset(0% 0% 0% 0%)",
        })
        .to(stage, settle({ clipPath: "inset(0% 0% 100% 0%)" }), 0)
        .to(
          scroller,
          { rotate: -7, yPercent: -20, transformOrigin: "100% 0%" },
          0,
        ),
  },

  // Family 4 — in sync: both pages move as one ------------------------------

  // Slider: the old page zooms out, both slide sideways, the new page zooms
  // back in. `ctx.direction` follows page order in routes.tsx (use
  // `ctx.traverse` too to make Back always move the other way).
  slider: {
    enter: ({ stage }, ctx) => {
      const d = ctx.direction;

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
      const d = ctx.direction;

      return gsap
        .timeline({ defaults: { ease: "power3.inOut" } })
        .to(stage, settle({ scale: 0.8, duration: seconds(0.4) }), 0)
        .to(
          stage,
          { xPercent: -110 * d, duration: seconds(0.7) },
          seconds(0.35),
        )
        .to(
          layers.overlay,
          { opacity: 0.3, duration: seconds(0.7) },
          seconds(0.35),
        );
    },
  },
});

export type TransitionName = keyof typeof transitions;

/** Every transition name, for pickers (debug panel). */
export const TRANSITION_NAMES = Object.keys(transitions) as TransitionName[];
