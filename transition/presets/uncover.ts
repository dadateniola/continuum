// Uncover: the new page waits underneath (`order: "under"`) while the old one
// slides up and away (down, going back up the route list). The new page
// settles from slightly smaller and darker as it's uncovered (the `overlay`
// layer, if the stage has one).

// Imports
import { gsap } from "@/lib/gsap";
import { defineTransition } from "../define";
import { optionalLayer, settle, tidy } from "./utils";

const UNCOVER = { duration: 1, ease: "expo.inOut" };

export const uncover = defineTransition({
  order: "under",
  enter: (els) => {
    const overlay = optionalLayer(els, "overlay");
    const timeline = gsap
      .timeline({ defaults: UNCOVER })
      .fromTo(els.stage, { scale: 0.94 }, { scale: 1 }, 0);

    if (overlay) timeline.fromTo(overlay, { opacity: 0.5 }, { opacity: 0 }, 0);
    return timeline;
  },
  reveal: 0.5,
  // Cut off while still small or dimmed: finish settling
  interrupt: (els) => {
    const overlay = optionalLayer(els, "overlay");
    const timeline = gsap
      .timeline({ defaults: tidy })
      .to(els.stage, { scale: 1 }, 0);

    if (overlay) timeline.to(overlay, { opacity: 0 }, 0);
    return timeline;
  },
  // The old page is on top: its exit is what uncovers the new one. It's
  // removed when the exit ends.
  exit: ({ stage }, { direction }) =>
    gsap.to(stage, settle({ yPercent: -100 * direction, ...UNCOVER })),
});
