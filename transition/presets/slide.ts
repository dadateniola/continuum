// Slide: the new page slides in over the old one, from the bottom (from the
// top when going back up the route list). The old page drifts the same way
// and darkens (the `overlay` layer, if the stage has one).

// Imports
import { gsap } from "@/lib/gsap";
import { defineTransition } from "../define";
import { optionalLayer, settle, tidy } from "./utils";

const SLIDE = { duration: 1, ease: "expo.inOut" };

export const slide = defineTransition({
  enter: ({ stage }, { direction }) =>
    gsap.fromTo(
      stage,
      { yPercent: 100 * direction },
      { yPercent: 0, ...SLIDE },
    ),
  reveal: 0.6,
  // Cut off mid-slide: finish sliding in under whatever comes next
  interrupt: ({ stage }) => gsap.to(stage, { yPercent: 0, ...tidy }),
  exit: (els, { direction }) => {
    const overlay = optionalLayer(els, "overlay");
    const timeline = gsap
      .timeline({ defaults: SLIDE })
      .to(els.stage, settle(), 0)
      .to(els.scroller, { yPercent: -20 * direction }, 0);

    if (overlay) timeline.to(overlay, { opacity: 0.5 }, 0);
    return timeline;
  },
});
