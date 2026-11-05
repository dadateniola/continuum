// Types
import type { PageAnimation } from "@/transition/types";

// Imports
import { gsap } from "@/lib/gsap";

// Helpers
const duration = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.8;

// Animation
export const defaultAnimation: PageAnimation = {
  enter: ({ stage }) =>
    gsap.fromTo(
      stage,
      { autoAlpha: 0, scale: 1.2 },
      { autoAlpha: 1, scale: 1, duration: duration(), ease: "power3.out" },
    ),

  // to(): continues from the stage's current state if it was mid-enter.
  exit: ({ stage }) =>
    gsap.to(stage, { scale: 0.9, duration: duration(), ease: "power3.out" }),
};
