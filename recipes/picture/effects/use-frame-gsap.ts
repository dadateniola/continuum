"use client";

// What the motion effects share: run GSAP on the frame once it exists, with
// the right scroller. Inside a page that's the page's own scroller (each page
// scrolls on its own), and the effect waits until the page's elements are
// mounted. Outside a page (a menu, the navbar) it's the window.

// Imports
import { gsap } from "@/lib/gsap";
import { useEffectEvent, useLayoutEffect } from "react";
import { useOptionalStage } from "@/transition/advanced";

export type FrameContext = {
  frame: HTMLDivElement;
  /** For ScrollTrigger's `scroller`. */
  scroller: HTMLElement | Window;
  /**
   * Calls back once the page is revealed (at once outside a page), so a
   * reveal never plays unseen behind a page transition.
   */
  onReveal: (callback: () => void) => () => void;
};

const now = (callback: () => void) => {
  callback();
  return () => {};
};

/**
 * Runs `setup` inside a gsap.context on the frame; everything it creates is
 * reverted on unmount or when a dependency changes.
 */
export const useFrameGSAP = (
  frameRef: React.RefObject<HTMLDivElement | null>,
  setup: (ctx: FrameContext) => void | (() => void),
  dependencies: unknown[],
) => {
  const stage = useOptionalStage();
  const run = useEffectEvent(setup);
  const whenMounted = stage?.whenMounted;

  useLayoutEffect(() => {
    let cleanup: void | (() => void);
    let context: gsap.Context | undefined;
    let isCancelled = false;

    const start = () => {
      const frame = frameRef.current;
      if (isCancelled || !frame) return;

      context = gsap.context(() => {
        cleanup = run({
          frame,
          scroller: stage?.scrollerRef.current ?? window,
          onReveal: stage?.onReveal ?? now,
        });
      }, frame);
    };

    const cancel = whenMounted ? whenMounted(start) : (start(), undefined);

    return () => {
      isCancelled = true;
      cancel?.();
      cleanup?.();
      context?.revert();
    };
    // `stage` is read for its refs and onReveal, which never change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [whenMounted, ...dependencies]);
};
