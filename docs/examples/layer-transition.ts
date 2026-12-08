// docs/examples/layer-transition.ts
import { gsap } from "@/lib/gsap";
import { stage } from "./stage";
import { defineTransitions } from "@/transition";

export const transitions = defineTransitions(stage, {
  wipe: {
    // A dark panel sweeps up over the new page, then away
    enter: ({ layers }) =>
      gsap
        .timeline()
        .fromTo(
          layers.wipe,
          { autoAlpha: 1, yPercent: 100 },
          { yPercent: 0, duration: 0.6, ease: "power3.in" },
        )
        .to(layers.wipe, { yPercent: -100, duration: 0.6, ease: "power3.out" }),
    reveal: 0.7,
    // Cut off mid-wipe: the panel leaves rather than freezing on screen
    interrupt: ({ layers }) =>
      gsap.to(layers.wipe, { autoAlpha: 0, duration: 0.3 }),
    // The old page darkens under the panel
    exit: ({ layers }) =>
      gsap.to(layers.overlay, { opacity: 0.6, duration: 0.6 }),
  },
});
