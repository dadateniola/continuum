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
//   place as it leaves (a no-op for a page that had fully entered);
// - a transition whose enter leaves something an exit can't settle (a clip,
//   a layer) defines `interrupt` to finish or undo it. It runs alongside the
//   new exit, so it animates rather than jumps;
// - an exit that animates a property an interrupt may still be animating
//   (clipPath) uses `overwrite: "auto"` to take it over;
// - movement of what's on screen uses the scroller (always screen-sized), not
//   the content (which can be much taller).

// Types
import type { StageElements, TransitionContext } from "@/transition";

// Imports
import { stage } from "./stage";
import { gsap } from "@/lib/gsap";
import { defineTransitions, findSharedPair, flyShared } from "@/transition";

// Helpers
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
/** Timing for interrupts finishing what an enter left half-done. */
const tidy = () => ({ duration: 0.6, ease: "power2.out" });

const settle = (overrides: gsap.TweenVars = {}): gsap.TweenVars => ({
  xPercent: 0,
  yPercent: 0,
  scale: 1,
  rotate: 0,
  ...overrides,
});

// Lift: the default. The new page opens upwards from the bottom edge (a clip),
// its content rising a little slower inside it; the old page drifts up and
// darkens underneath. Going back up the page list, everything runs the other
// way. Shared by `shared` as its fallback.
const LIFT = { duration: 1.2, ease: "expo.inOut" };

const liftEnter = (
  { stage, scroller }: Pick<StageElements, "stage" | "scroller">,
  { direction }: TransitionContext,
) =>
  gsap
    .timeline({ defaults: LIFT })
    .fromTo(
      stage,
      {
        clipPath:
          direction === 1 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
      },
      { clipPath: "inset(0% 0% 0% 0%)" },
      0,
    )
    .fromTo(scroller, { yPercent: 30 * direction }, { yPercent: 0 }, 0);

/** Finishes a cut-off lift: fully open, content back in place. */
const settleLift = ({ stage, scroller }: StageElements) =>
  gsap
    .timeline({ defaults: tidy() })
    .to(stage, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
    .to(scroller, { yPercent: 0 }, 0);

export const transitions = defineTransitions(stage, {
  // Family 0 — the demo site's own ------------------------------------------

  lift: {
    enter: liftEnter,
    // The new page's intro starts as it's half open
    reveal: 0.65,
    // Cut off mid-way: open fully under whatever comes next
    interrupt: (els) => settleLift(els),
    exit: ({ stage, scroller, layers }, { direction }) =>
      gsap
        .timeline({ defaults: LIFT })
        .to(stage, settle(), 0)
        .to(scroller, { yPercent: -15 * direction }, 0)
        .to(layers.overlay, { opacity: 0.55 }, 0),
  },

  // Shared element: an image on the old page (a card, the next-case band)
  // flies into its place on the new one (the project hero), above everything,
  // while the new page fades in under it. Back runs it the other way (hero
  // to card), on the restored scroll position. No pair on screen: lift.
  shared: {
    enter: (els, ctx) => {
      const pair = findSharedPair(els);
      if (!pair) return liftEnter(els, ctx);

      return gsap
        .timeline()
        .add(flyShared(pair, els.stage, { duration: 1.2 }), 0)
        .fromTo(
          els.stage,
          { opacity: 0 },
          { opacity: 1, duration: 0.7, ease: "power2.inOut" },
          0.3,
        );
    },
    reveal: 0.7,
    // Cut off: finish fading in, or opening if it lifted (the engine drops
    // the flight)
    interrupt: (els) =>
      settleLift(els).to(els.stage, { opacity: 1, ...tidy() }, 0),
    // The old page barely moves (the image is leaving it), and darkens
    exit: ({ stage, scroller, layers }, { direction }) =>
      gsap
        .timeline({ defaults: LIFT })
        .to(stage, settle(), 0)
        .to(scroller, { yPercent: -6 * direction }, 0)
        .to(layers.overlay, { opacity: 0.45 }, 0),
  },

  // The original library: kept for the debug panel's override --------------

  // New page slides up from the bottom; old page scales back and darkens
  // underneath (overlay layer, see stage.tsx).
  slide: {
    enter: ({ stage }) =>
      gsap.fromTo(
        stage,
        { yPercent: 100 },
        { yPercent: 0, duration: 1, ease: "expo.inOut" },
      ),
    exit: ({ stage, layers }) =>
      gsap
        .timeline({ defaults: { duration: 1, ease: "expo.inOut" } })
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
        { yPercent: 0, duration: 1.1, ease: "expo.inOut" },
      ),
    exit: ({ stage, scroller, layers }) =>
      gsap
        .timeline({ defaults: { duration: 1.1, ease: "expo.inOut" } })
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
        { yPercent: 0, duration: 1, ease: "expo.inOut" },
      ),
    exit: ({ stage, layers }) =>
      gsap
        .timeline({ defaults: { duration: 1, ease: "expo.inOut" } })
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
          duration: 1,
          ease: "expo.inOut",
        },
      ),
    // Cut off half-open: keep opening while the next page covers it.
    interrupt: ({ stage }) =>
      gsap.to(stage, { clipPath: "inset(0% 0% 0% 0%)", ...tidy() }),
    // Nothing moves for a page that had fully entered; settle() only puts a
    // half-entered page back in place while it's covered.
    exit: ({ stage }) =>
      gsap.to(stage, settle({ duration: 1, ease: "expo.inOut" })),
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
          duration: 1.1,
          ease: "power3.inOut",
        },
      );
    },
    // Cut off part-way: grow the circle (same centre) to cover the screen.
    interrupt: ({ stage }) => {
      const circle = stage.style.clipPath.match(
        /circle\(([\d.]+)px at ([\d.]+)px ([\d.]+)px\)/,
      );
      if (!circle) return;

      const [x, y] = [Number(circle[2]), Number(circle[3])];
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      return gsap.to(stage, {
        clipPath: `circle(${radius}px at ${x}px ${y}px)`,
        ...tidy(),
      });
    },
    exit: ({ stage, layers }) =>
      gsap
        .timeline({
          defaults: { duration: 1.1, ease: "power3.inOut" },
        })
        .to(stage, settle({ scale: 1.1 }), 0)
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
        .timeline({ defaults: { duration: 1, ease: "power3.out" } })
        .fromTo(stage, { scale: 0.92 }, { scale: 1 }, 0.2)
        .fromTo(layers.overlay, { opacity: 0.6 }, { opacity: 0 }, 0.2),
    // Cut off while still dimmed: lift the overlay. (An exit that dims it
    // again wins: it's created after, so it renders last each frame.)
    interrupt: ({ layers }) =>
      gsap.to(layers.overlay, { opacity: 0, ...tidy() }),
    exit: ({ stage }) =>
      gsap
        .timeline()
        .set(stage, { transformOrigin: "100% 100%" })
        .to(
          stage,
          settle({
            xPercent: 120,
            rotate: 8,
            duration: 0.9,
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
        { scale: 1, duration: 1.1, ease: "power3.inOut" },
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
          defaults: { duration: 1.1, ease: "power3.inOut" },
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
          duration: 1.2,
          ease: "expo.inOut",
        },
      ),
    exit: ({ stage, scroller }) =>
      gsap
        .timeline({ defaults: { duration: 1.2, ease: "expo.inOut" } })
        // Start from the clip a split / tilt left behind, else full screen
        // (GSAP can't blend a circle into an inset). overwrite: take the clip
        // over from an interrupt that's still opening it.
        .set(stage, {
          clipPath: stage.style.clipPath.startsWith("inset")
            ? stage.style.clipPath
            : "inset(0% 0% 0% 0%)",
          overwrite: "auto",
        })
        .to(
          stage,
          settle({ clipPath: "inset(0% 0% 100% 0%)", overwrite: "auto" }),
          0,
        )
        .to(
          scroller,
          { rotate: -7, yPercent: -20, transformOrigin: "100% 0%" },
          0,
        ),
  },

  // Family 1 — cover screen: a curtain above everything, between sites ------
  // Panels in the destination site's colours rise from the bottom, the new
  // page appears underneath once covered, the site name rises in and out,
  // then the panels leave through the top. Neither page moves.
  curtain: {
    enter: ({ stage, layers }) => {
      const q = gsap.utils.selector(layers.curtain);
      const panels = q("[data-curtain-panel]");

      return (
        gsap
          .timeline({ defaults: { ease: "expo.inOut" } })
          // Hidden before the first paint (a timeline's set waits for the
          // next tick otherwise).
          .set(stage, { autoAlpha: 0, immediateRender: true })
          .set(layers.curtain, { autoAlpha: 1 })
          .fromTo(
            panels,
            { yPercent: 100 },
            { yPercent: 0, duration: 0.8, stagger: 0.12 },
          )
          // Covered: swap the page in underneath.
          .set(stage, { autoAlpha: 1 })
          .fromTo(
            q("[data-curtain-line]"),
            { yPercent: 110 },
            { yPercent: 0, duration: 0.6, ease: "expo.out" },
            "-=0.1",
          )
          .to(q("[data-curtain-line]"), {
            yPercent: -110,
            duration: 0.45,
            ease: "expo.in",
            delay: 0.3,
          })
          // Last in, first out.
          .to([...panels].reverse(), {
            yPercent: -100,
            duration: 0.8,
            stagger: 0.12,
          })
      );
    },
    // Cut off mid-curtain: the name and panels leave through the top
    // (quickly), uncovering whatever comes next. A newer curtain, if any, is
    // already above this one.
    interrupt: ({ layers }) => {
      const q = gsap.utils.selector(layers.curtain);
      return gsap
        .timeline({ defaults: tidy() })
        .to(q("[data-curtain-line]"), { yPercent: -110 }, 0)
        .to(
          [...q("[data-curtain-panel]")].reverse(),
          { yPercent: -100, stagger: 0.08 },
          0,
        );
    },
    // The old page just waits to be covered (and removed).
    exit: ({ stage }) =>
      gsap.to(stage, settle({ duration: 0.6, ease: "power2.out" })),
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
          { xPercent: 0, duration: 0.7 },
          0.35,
        )
        .to(stage, { scale: 1, duration: 0.4 }, 1);
    },
    exit: ({ stage, layers }, ctx) => {
      const d = ctx.direction;

      return gsap
        .timeline({ defaults: { ease: "power3.inOut" } })
        .to(stage, settle({ scale: 0.8, duration: 0.4 }), 0)
        .to(stage, { xPercent: -110 * d, duration: 0.7 }, 0.35)
        .to(layers.overlay, { opacity: 0.3, duration: 0.7 }, 0.35);
    },
  },
});

export type TransitionName = keyof typeof transitions;

/** Every transition name, for pickers (debug panel). */
export const TRANSITION_NAMES = Object.keys(transitions) as TransitionName[];
