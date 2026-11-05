// Every page transition the site can use. Add one here, then pick it per
// route (routes.tsx → `transition`) or per pair (index.ts → resolveTransition).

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

  // New page wipes up from the bottom; old page lifts and darkens (overlay layer).
  // Select with q() (scoped to the stage), never global selectors.
  wipe: {
    enter: ({ stage }) =>
      gsap.fromTo(
        stage,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: seconds(1), ease: "expo.inOut" },
      ),
    exit: ({ stage, layers }) =>
      gsap
        .timeline({ defaults: { duration: seconds(1), ease: "expo.inOut" } })
        .to(stage, { yPercent: -15 }, 0)
        .to(layers.overlay, { opacity: 0.6 }, 0),
  },
});

export type TransitionName = keyof typeof transitions;
