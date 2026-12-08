// Curtain: a panel rises over the old page, then lifts off the top to show
// the new one. Neither page moves.
//
// The panel is the stage's `curtain` layer (the default stage has one, in
// the page's text colour). Your own stage can render one too: an element
// covering the stage, hidden until this shows it:
//   <div {...layer("curtain")} className="absolute inset-0 invisible bg-black" />
// Without it, the new page just wipes up over the old one.

// Imports
import { gsap } from "@/lib/gsap";
import { defineTransition } from "../define";
import { optionalLayer, tidy } from "./utils";

const OPEN = "inset(0% 0% 0% 0%)";

export const curtain = defineTransition({
  enter: (els) => {
    const panel = optionalLayer(els, "curtain");
    const timeline = gsap
      .timeline({ defaults: { duration: 0.8, ease: "expo.inOut" } })
      // The new stage opens from the bottom with the panel covering it, so
      // the panel seems to rise over the old page.
      .fromTo(
        els.stage,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: OPEN },
        0,
      );

    if (panel) {
      timeline
        // Shown before the first paint (a timeline's set waits a tick)
        .set(panel, { autoAlpha: 1, immediateRender: true }, 0)
        // Covered: the panel lifts off the top
        .to(panel, { yPercent: -100 }, ">0.1");
    }

    return timeline;
  },
  // The page's intro starts as the panel lifts
  reveal: 0.9,
  // Cut off mid-curtain: open fully and lift the panel away (quickly)
  interrupt: (els) => {
    const panel = optionalLayer(els, "curtain");
    const timeline = gsap
      .timeline({ defaults: tidy })
      .to(els.stage, { clipPath: OPEN }, 0);

    if (panel) timeline.to(panel, { yPercent: -100 }, 0);
    return timeline;
  },
  // No exit: the old page waits to be covered
});
