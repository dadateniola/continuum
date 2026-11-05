// Every page transition the site can use. Add one here, then pick it per
// route (routes.tsx → `transition`), per group (`defineGroup`), or per pair
// (index.ts → resolveTransition).

// Imports
import { stage } from "./stage";
import { gsap } from "@/lib/gsap";
import { defineTransitions } from "@/transition";

// Helpers
const seconds = (s: number) =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : s;

export const transitions = defineTransitions(stage, {
  // New page fades + settles in; old page shrinks back underneath.
  fade: {
    enter: ({ stage }) =>
      gsap.fromTo(
        stage,
        { autoAlpha: 0, scale: 1.2 },
        { autoAlpha: 1, scale: 1, duration: seconds(0.8), ease: "power3.out" },
      ),
    exit: ({ stage }) =>
      gsap.to(stage, { scale: 0.9, duration: seconds(0.8), ease: "power3.out" }),
  },

  // Each transition receives the stage's elements:
  //   { stage, scroller, content, layers, q }
  // `q(".title")` selects inside this stage only. Several stages are mounted
  // at once, so never use global selectors. `exit` must use to() (never
  // fromTo()) so it can continue from a half-finished enter.
  //
  // wipe: {
  //   enter: ({ stage }) =>
  //     gsap.fromTo(
  //       stage,
  //       { clipPath: "inset(100% 0% 0% 0%)" },
  //       { clipPath: "inset(0% 0% 0% 0%)", duration: seconds(1), ease: "expo.inOut" },
  //     ),
  //   exit: ({ stage }) =>
  //     gsap.to(stage, { yPercent: -15, duration: seconds(1), ease: "expo.inOut" }),
  // },
});

export type TransitionName = keyof typeof transitions;
