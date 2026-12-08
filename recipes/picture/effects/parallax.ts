"use client";

// Scroll parallax: the image's layer moves while the frame crosses the
// screen. The frame stays put (it's the trigger).
//
// - inner: the frame clips; the layer is drawn `scale` larger and travels
//   `shift`% each way, so no edge ever shows.
// - float: the layer drifts a share of the screen height each way, and the
//   frame doesn't clip (decor floating over a page).

// Imports
import { gsap } from "@/lib/gsap";
import { useFrameGSAP } from "./use-frame-gsap";
import { parallaxScale } from "../utils/sizes";
import { prefersReducedMotion } from "@/transition";

export type ParallaxPlan =
  { mode: "inner"; shift: number } | { mode: "float"; speed: number } | null;

export const useParallax = (
  frameRef: React.RefObject<HTMLDivElement | null>,
  mediaRef: React.RefObject<HTMLDivElement | null>,
  plan: ParallaxPlan,
) => {
  const mode = plan?.mode ?? null;
  const amount = plan ? (plan.mode === "inner" ? plan.shift : plan.speed) : 0;

  useFrameGSAP(
    frameRef,
    ({ frame, scroller }) => {
      const media = mediaRef.current;
      if (!mode || !media || prefersReducedMotion()) return;

      const scrollTrigger: ScrollTrigger.Vars = {
        trigger: frame,
        scroller,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        invalidateOnRefresh: true,
      };

      if (mode === "inner") {
        // Translate, then scale: the shift isn't magnified
        const scale = parallaxScale(amount);
        gsap.fromTo(
          media,
          { yPercent: -amount, scale },
          { yPercent: amount, scale, ease: "none", scrollTrigger },
        );
        return;
      }

      // Function values: a resize (refresh) re-reads the screen height
      gsap.fromTo(
        media,
        { y: () => innerHeight * amount },
        { y: () => -innerHeight * amount, ease: "none", scrollTrigger },
      );
    },
    [mode, amount],
  );
};
