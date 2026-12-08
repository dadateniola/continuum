// docs/examples/interrupt.ts
import { gsap } from "@/lib/gsap";
import { defineTransition } from "@/transition";

const SETTLED = { xPercent: 0, yPercent: 0, scale: 1, rotate: 0 };

export const iris = defineTransition({
  enter: ({ stage }) =>
    gsap.fromTo(
      stage,
      { clipPath: "circle(0% at 50% 50%)" },
      { clipPath: "circle(75% at 50% 50%)", duration: 1, ease: "power2.inOut" },
    ),
  // Cut off half-open: no exit knows about the clip, so open it fully
  interrupt: ({ stage }) =>
    gsap.to(stage, {
      clipPath: "circle(75% at 50% 50%)",
      duration: 0.6,
      ease: "power2.out",
    }),
  // to(), never fromTo(): carries on from wherever the page is
  exit: ({ stage }) =>
    gsap.to(stage, { ...SETTLED, opacity: 0.4, duration: 1 }),
});
