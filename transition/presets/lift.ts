// Lift: the new page opens upwards from the bottom edge (a clip), its content
// rising a little slower inside it; the old page drifts up and darkens
// underneath (the `overlay` layer, if the stage has one). Going back up the
// route list, everything runs the other way.

// Imports
import { gsap } from "@/lib/gsap";
import { defineTransition } from "../define";
import { optionalLayer, settle, tidy } from "./utils";

const LIFT = { duration: 1.2, ease: "expo.inOut" };

export const lift = defineTransition({
  enter: ({ stage, scroller }, { direction }) =>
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
      .fromTo(scroller, { yPercent: 30 * direction }, { yPercent: 0 }, 0),
  // The new page's intro starts as it's half open
  reveal: 0.65,
  // Cut off mid-way: open fully, content back in place
  interrupt: ({ stage, scroller }) =>
    gsap
      .timeline({ defaults: tidy })
      .to(stage, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
      .to(scroller, { yPercent: 0 }, 0),
  exit: (els, { direction }) => {
    const overlay = optionalLayer(els, "overlay");
    const timeline = gsap
      .timeline({ defaults: LIFT })
      .to(els.stage, settle(), 0)
      .to(els.scroller, { yPercent: -15 * direction }, 0);

    if (overlay) timeline.to(overlay, { opacity: 0.55 }, 0);
    return timeline;
  },
});
