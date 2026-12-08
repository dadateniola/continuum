"use client";

// The hooks pages (and shell UI) use to talk to the engine. useStage and
// useStageGSAP are public; useStageLayoutEffect is the engine's own;
// useIntroHold is in ./advanced.

// Imports
import { useRef, useCallback, useEffectEvent, useLayoutEffect } from "react";
import type { Query } from "./core/stage-context";
import { useStage } from "./core/stage-context";
import { useOptionalTransitionEngine } from "./core/provider";
import { prefersReducedMotion } from "./motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export { useStage };

/** What `useStageGSAP`'s callback gets. */
export type StageGSAPContext = {
  /** Elements matching a selector inside this page's content. */
  q: Query;
  /**
   * For ScrollTriggers made after the callback returns (in a handler, a
   * SplitText `onSplit`): adds this page's scroller to their vars.
   */
  st: (vars: ScrollTrigger.Vars) => ScrollTrigger.Vars;
  /** This page's scroller (it scrolls, not the window). */
  scroller: HTMLDivElement;
  /**
   * Transition that brought this page in (null on first load), so an intro
   * can skip what the transition already did (a shared image landing).
   */
  enteredWith: string | null;
};

type StageGSAPCallback<R> = (ctx: StageGSAPContext) => R;

/**
 * The one hook for animating inside a page: useGSAP, scoped to it.
 *
 * - Selector strings in tweens resolve inside the page's content; `q()`
 *   returns the elements themselves.
 * - ScrollTriggers created while the callback runs use this page's scroller.
 *   Ones created later need `st()`.
 * - Everything it creates is reverted when the page leaves, or when a
 *   dependency changes (pass them as the second argument). Return a
 *   function for anything else to clean up.
 *
 * With `{ intro: true }` it's the page's intro: return the animation. It's
 * built paused before the first paint (its starting state never flashes)
 * and played once the page is revealed (the transition's `reveal` point, or
 * the end of its enter). Reduced motion jumps it to the end. On first load,
 * cover the first paint with a loader that holds the intro (`useIntroHold`).
 *
 * @example
 * useStageGSAP(({ q }) => {
 *   gsap.from(q(".card"), { y: 40, scrollTrigger: { trigger: q(".cards")[0] } });
 * });
 *
 * useStageGSAP(({ q }) => gsap.from(q("h1 span"), { yPercent: 100 }), { intro: true });
 */
export function useStageGSAP(
  callback: StageGSAPCallback<gsap.core.Animation | void>,
  config: { intro: true },
): void;
export function useStageGSAP(
  callback: StageGSAPCallback<void | (() => void) | gsap.core.Animation>,
  config?: unknown[] | { dependencies?: unknown[]; intro?: false },
): void;
export function useStageGSAP(
  callback: StageGSAPCallback<unknown>,
  config: unknown[] | { dependencies?: unknown[]; intro?: boolean } = [],
) {
  const { scrollerRef, contentRef, q, onReveal, enteredWith } = useStage();
  const { dependencies = [], intro = false } = Array.isArray(config)
    ? { dependencies: config }
    : config;

  useStageLayoutEffect(
    () => {
      const scroller = scrollerRef.current!;
      let result: unknown;

      const context = gsap.context(() => {
        const before = ScrollTrigger.defaults({}).scroller;
        ScrollTrigger.defaults({ scroller });
        try {
          result = callback({
            q,
            st: (vars) => ({ scroller, ...vars }),
            scroller,
            enteredWith,
          });
        } finally {
          ScrollTrigger.defaults({ scroller: before });
        }
      }, contentRef.current!);

      // An intro waits, paused at its start, until the page is revealed
      let stopWaiting: (() => void) | undefined;
      if (intro && result instanceof gsap.core.Animation) {
        const anim = result.pause(0);
        stopWaiting = onReveal(() => {
          if (prefersReducedMotion()) anim.progress(1);
          else anim.play();
        });
      }

      return () => {
        stopWaiting?.();
        if (typeof result === "function") result();
        context.revert();
      };
    },
    // An intro is built once
    intro ? [] : dependencies,
  );
}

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
 * For a loader covering the first paint: holds the first page's intro
 * (`useStageGSAP(…, { intro: true })`) from mount until the returned
 * `release()` is called, or the loader unmounts. Call release when the page
 * starts to show (the loader begins to lift), so the intro plays as it's
 * uncovered.
 *
 * Anything else the first intro should wait for can hold it too (a hero
 * image until it loads). Pass `enabled: false` to not hold. Only the first
 * load has a gate: later holds change nothing. Outside TransitionProvider
 * it does nothing.
 *
 * @example
 * const release = useIntroHold();
 * useGSAP(() => {
 *   gsap.timeline().to(".count", { … }).add(release).to(".loader", { yPercent: -100 });
 * });
 */
export const useIntroHold = (enabled = true) => {
  const holdIntro = useOptionalTransitionEngine()?.holdIntro;
  const releaseRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    if (!enabled || !holdIntro) return;
    const release = holdIntro();
    releaseRef.current = release;
    return release;
  }, [enabled, holdIntro]);

  return useCallback(() => releaseRef.current?.(), []);
};
