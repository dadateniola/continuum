"use client";

// The hooks pages (and shell UI) use to talk to the engine.

// Imports
import { useRef, useCallback, useEffectEvent, useLayoutEffect } from "react";
import type { Query } from "./core/stage-context";
import { useStage } from "./core/stage-context";
import { useTransitionEngine } from "./core/provider";
import { prefersReducedMotion } from "./motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export { useStage };

/**
 * useGSAP scoped to this page. Selector strings in tweens resolve inside the
 * page's content; `q()` does the same when you need the elements themselves.
 * ScrollTriggers created while the callback runs default to this page's
 * scroller. Ones created later (in a callback, a SplitText `onSplit`) need
 * `st()`, which points them at it explicitly.
 *
 * @example
 * useStageGSAP(({ q }) => {
 *   gsap.from(q(".card"), { y: 40, scrollTrigger: { trigger: ".cards" } });
 * });
 */
export const useStageGSAP = (
  callback: (ctx: {
    st: (vars: ScrollTrigger.Vars) => ScrollTrigger.Vars;
    q: Query;
    scroller: HTMLDivElement;
  }) => void | (() => void),
  dependencies: unknown[] = [],
) => {
  const { scrollerRef, contentRef, q } = useStage();

  useStageLayoutEffect(() => {
    const scroller = scrollerRef.current!;
    let cleanup: void | (() => void);

    const context = gsap.context(() => {
      const before = ScrollTrigger.defaults({}).scroller;
      ScrollTrigger.defaults({ scroller });
      try {
        cleanup = callback({
          st: (vars) => ({ scroller, ...vars }),
          q,
          scroller,
        });
      } finally {
        ScrollTrigger.defaults({ scroller: before });
      }
    }, contentRef.current!);

    return () => {
      cleanup?.();
      context.revert();
    };
  }, dependencies);
};

/**
 * useLayoutEffect for page hooks that need the stage's elements (its
 * content, scroller): waits until the Stage has attached them, which
 * happens after the page's own layout effects on mount. Still runs before
 * the first paint, and before the page's enter animation.
 */
export const useStageLayoutEffect = (
  effect: () => void | (() => void),
  dependencies: unknown[],
) => {
  const { whenMounted } = useStage();
  const run = useEffectEvent(effect);

  useLayoutEffect(() => {
    let cleanup: void | (() => void);
    let isCancelled = false;

    const cancel = whenMounted(() => {
      if (!isCancelled) cleanup = run();
    });

    return () => {
      isCancelled = true;
      cancel();
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [whenMounted, ...dependencies]);
};

/**
 * A page's intro: built paused before the first paint (so its starting
 * state never flashes), played when the page is revealed (see `onReveal`).
 * Selector strings resolve inside the page. Reduced motion jumps to the end.
 * Return the animation; everything it set is reverted on unmount.
 *
 * On first load the server HTML is painted before this runs, so the intro's
 * starting state would flash in: cover the first paint with a loader that
 * holds the intro (`useIntroHold`).
 *
 * @example
 * useStageIntro(({ q }) =>
 *   gsap.timeline().from(q("h1 span"), { yPercent: 100, stagger: 0.08 }),
 * );
 */
export const useStageIntro = (
  build: (ctx: {
    q: Query;
    /** See `useStage().enteredWith`. */
    enteredWith: string | null;
  }) => gsap.core.Animation | void,
) => {
  const { contentRef, onReveal, q, enteredWith } = useStage();

  useStageLayoutEffect(() => {
    let anim: gsap.core.Animation | void;
    const context = gsap.context(() => {
      anim = build({ q, enteredWith });
      anim?.pause(0);
    }, contentRef.current!);

    const stop = onReveal(() => {
      if (!anim) return;
      if (prefersReducedMotion()) anim.progress(1);
      else anim.play();
    });

    return () => {
      stop();
      context.revert();
    };
  }, []);
};

/**
 * This page's scroll: its scroller element and smooth scroll instance (read
 * them in effects and handlers). `scrollTo` uses Lenis when there is one.
 *
 * @example
 * const { scrollTo } = useStageScroll();
 * <button onClick={() => scrollTo(0)}>Back to top</button>
 */
export const useStageScroll = () => {
  const { scrollerRef, lenisRef } = useStage();

  const scrollTo = useCallback(
    (target: number | HTMLElement, options?: { immediate?: boolean }) => {
      const lenis = lenisRef.current;
      if (lenis) return lenis.scrollTo(target, options);

      const scroller = scrollerRef.current;
      if (!scroller) return;
      const top =
        typeof target === "number"
          ? target
          : target.getBoundingClientRect().top -
            scroller.getBoundingClientRect().top +
            scroller.scrollTop;
      scroller.scrollTo({
        top,
        behavior:
          options?.immediate || prefersReducedMotion() ? "auto" : "smooth",
      });
    },
    [lenisRef, scrollerRef],
  );

  return { scrollerRef, lenisRef, scrollTo };
};

/**
 * For a loader covering the first paint: holds the first page's intro
 * (`useStageIntro`) from mount until the returned `release()` is called, or
 * the loader unmounts. Call release when the page starts to show (the loader
 * begins to lift), so the intro plays as it's uncovered.
 *
 * @example
 * const release = useIntroHold();
 * useGSAP(() => {
 *   gsap.timeline().to(".count", { … }).add(release).to(".loader", { yPercent: -100 });
 * });
 */
export const useIntroHold = () => {
  const { holdIntro } = useTransitionEngine();
  const releaseRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const release = holdIntro();
    releaseRef.current = release;
    return release;
  }, [holdIntro]);

  return useCallback(() => releaseRef.current?.(), []);
};
