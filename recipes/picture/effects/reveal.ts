"use client";

// Scroll reveal: when the frame comes on screen, it opens from the bottom
// (a clip) while the image settles from a zoom. Plays once, and:
// - inside a page, not before the page is revealed (never unseen behind a
//   transition);
// - not onto an image still loading: it waits for it, at most `timeout` ms;
// - not at all for a shared element that just landed here (the flight was
//   its reveal).
// Reduced motion: shown as is.

// Imports
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useFrameGSAP } from "./use-frame-gsap";
import { prefersReducedMotion } from "@/transition";

/** Calls back once the frame's image is no longer loading, or after `timeout`. */
const whenSettled = (
  frame: HTMLElement,
  timeout: number,
  callback: () => void,
) => {
  if (frame.dataset.phase !== "loading") {
    callback();
    return () => {};
  }

  const done = () => {
    observer.disconnect();
    clearTimeout(timer);
    callback();
  };
  const observer = new MutationObserver(() => {
    if (frame.dataset.phase !== "loading") done();
  });
  observer.observe(frame, { attributeFilter: ["data-phase"] });
  const timer = setTimeout(done, timeout);

  return () => {
    observer.disconnect();
    clearTimeout(timer);
  };
};

export const useReveal = (
  frameRef: React.RefObject<HTMLDivElement | null>,
  enabled: boolean,
  timeout: number,
) => {
  useFrameGSAP(
    frameRef,
    ({ frame, scroller, onReveal }) => {
      if (!enabled || prefersReducedMotion()) return;

      const img = frame.querySelector("img");
      const reveal = gsap
        .timeline({ paused: true })
        .fromTo(
          frame,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" },
        );
      if (img) {
        // Zoomed only once it plays: until then the image keeps its size,
        // so a shared element flying in measures it at rest
        reveal.fromTo(
          img,
          { scale: 1.2 },
          { scale: 1, duration: 1.8, ease: "expo.out", immediateRender: false },
          0,
        );
      }

      let stopWaiting = () => {};
      const play = () => {
        if (frame.matches("[data-shared-arrival]")) {
          reveal.progress(1);
          return;
        }
        stopWaiting = whenSettled(frame, timeout, () => reveal.play());
      };

      ScrollTrigger.create({
        trigger: frame,
        scroller,
        start: "top 92%",
        once: true,
        // Deferred a microtask: a trigger already passed (a page restored by
        // Back) fires while it's still being created
        onEnter: () => {
          queueMicrotask(() => onReveal(play));
        },
      });

      return () => stopWaiting();
    },
    [enabled, timeout],
  );
};
