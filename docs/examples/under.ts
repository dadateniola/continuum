// docs/examples/under.ts
import { gsap } from "@/lib/gsap";
import { defineTransition } from "@/transition";

export const peel = defineTransition({
  // The new page goes beneath the current one
  order: "under",
  // It settles from slightly smaller as it's uncovered
  enter: ({ stage }) =>
    gsap.fromTo(stage, { scale: 0.95 }, { scale: 1, duration: 1 }),
  // The old page slides away, uncovering it. Removed when this ends.
  exit: ({ stage }, { direction }) =>
    gsap.to(stage, {
      xPercent: -100 * direction,
      duration: 1,
      ease: "expo.inOut",
    }),
});
