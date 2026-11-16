"use client";

import {
  useRef,
  useMemo,
  useEffect,
  useCallback,
  useContext,
  createContext,
  createElement,
  useLayoutEffect,
} from "react";

// Types
import type { StageEntry, StageStatus } from "./engine";

// Imports
import { cn } from "@/utils/cn";
import { createPortal } from "react-dom";
import { useTransitionEngine } from "./engine";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

// Type Definitions
type Query = (selector: string) => HTMLElement[];

type StageApi = {
  id: number;
  path: string;
  status: StageStatus;
  /**
   * The newest page. Usually on top, but "under" puts it beneath a page
   * that's still leaving.
   */
  isTop: boolean;
  stageRef: React.RefObject<HTMLDivElement | null>;
  scrollerRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  /**
   * Selector scoped to this page's content only. (Transitions' `q` searches
   * the whole stage, layers included.)
   */
  q: Query;
};

// Context
const StageContext = createContext<StageApi | null>(null);

// Helpers
const warnedLayers = new Set<string>();

/** Layer roots rendered by site Layers (anything marked data-layer outside the scroller). */
const collectLayers = (
  roots: (HTMLElement | null)[],
  scroller: HTMLElement,
  names: readonly string[],
) => {
  const layers: Record<string, HTMLElement> = {};

  // The stage (minus page content) and this page's screen layers.
  for (const root of roots) {
    root?.querySelectorAll<HTMLElement>("[data-layer]").forEach((el) => {
      if (!scroller.contains(el)) layers[el.dataset.layer!] = el;
    });
  }

  if (process.env.NODE_ENV !== "production") {
    for (const name of names) {
      if (layers[name] || warnedLayers.has(name)) continue;
      warnedLayers.add(name);
      console.warn(
        `[transition] Layer "${name}" is declared in site/stage but not rendered by its Layers or ScreenLayers component (or <ScreenLayerHost /> is missing).`,
      );
    }
  }

  return layers;
};

// Component
export const Stage = ({
  entry,
  isTop,
  children,
}: {
  entry: StageEntry;
  isTop: boolean;
  children: React.ReactNode;
}) => {
  const { id, path, status, enteredBy, exitingBy, stale } = entry;
  const { dispatch, site, screenHost } = useTransitionEngine();

  // Refs
  /** Engine-owned wrapper: transitions never get it, so nothing else animates it. */
  const frameRef = useRef<HTMLDivElement>(null);
  /** This page's screen layers, in the host above every stage. */
  const screenRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  /** Contexts holding everything `enter` animated, reverted once active. */
  const enterContextsRef = useRef<gsap.Context[]>([]);
  /** Status the lifecycle last ran with, to spot an interrupted enter. */
  const lastStatusRef = useRef<StageStatus | null>(null);
  /** Whether the enter animation reached its end. */
  const enterDoneRef = useRef(false);

  // The navigation currently moving this stage, if any
  const navigation =
    status === "entering" ? enteredBy : status === "exiting" ? exitingBy : null;

  // Lifecycle: each stage runs its own enter / exit
  useLayoutEffect(() => {
    const stage = stageRef.current!;
    const scroller = scrollerRef.current!;
    const content = contentRef.current!;

    // Cut off mid-enter: was entering, now leaving, and the enter never ended.
    const interrupted =
      status === "exiting" &&
      lastStatusRef.current === "entering" &&
      !enterDoneRef.current;
    lastStatusRef.current = status;

    if (status === "active") {
      // Undo every inline style enter set (stage, layers, their children…),
      // handing the page back to its CSS. Newest first: in Strict Mode enter
      // can run twice, and each context restores what the previous one left.
      enterContextsRef.current.reverse().forEach((ctx) => ctx.revert());
      enterContextsRef.current = [];

      // Triggers created while the stage was transformed measured wrong.
      ScrollTrigger.refresh();
      return;
    }

    if (!navigation) return;

    const els = {
      stage,
      scroller,
      content,
      layers: collectLayers(
        [stage, screenRef.current],
        scroller,
        site.stage.layers?.names ?? [],
      ),
      q: gsap.utils.selector(stage) as Query,
    };

    const pick = (name: string) =>
      site.transitions[name] ?? site.transitions[site.defaultTransition];
    const transition = pick(navigation.transition);
    const anims: gsap.core.Animation[] = [];

    // Contexts are scoped to the stage: selector strings ("h1") passed to
    // gsap inside a transition only match inside this stage.
    if (status === "entering") {
      const context = gsap.context(() => {
        anims.push(transition.enter(els, navigation.ctx));
      }, stage);
      enterContextsRef.current.push(context);

      // Fires straight away if already complete (zero duration under reduced
      // motion), never if killed. Unlike eventCallback("onComplete"), it
      // doesn't replace an onComplete the transition set itself.
      anims[0].then(() => {
        enterDoneRef.current = true;
        dispatch({ type: "ENTERED", id });
      });
    } else {
      gsap.context(() => {
        // The transition that brought the page in tidies up what its enter
        // left half-done, alongside the new exit.
        if (interrupted && enteredBy) {
          const cleanup = pick(enteredBy.transition).interrupt?.(
            els,
            enteredBy.ctx,
          );
          if (cleanup) anims.push(cleanup);
        }

        const exit = transition.exit(
          els,
          {
            ...navigation.ctx,
            interrupted,
            enteredWith: enteredBy?.transition ?? null,
          },
          () => dispatch({ type: "EXITED", id }),
        );
        anims.push(exit);

        // A page leaving above the new one ("under") is removed once its
        // exit ends, so calling done() is optional there.
        exit.then(() => dispatch({ type: "EXIT_COMPLETE", id }));
      }, stage);
    }

    // Kill (not revert) on status change or unmount: the next animation
    // continues from wherever this one left the stage.
    return () => {
      anims.forEach((anim) => anim.kill());
    };
  }, [status, id, navigation, enteredBy, site, dispatch]);

  // Stale: an older page left behind by a newer navigation. Fade it out so it
  // can't show through transitions that don't cover the screen (the slider's
  // gaps). Its exit keeps running underneath; removal is unchanged.
  useLayoutEffect(() => {
    if (!stale) return;

    // Its screen layers too: they live outside the frame.
    const targets = [frameRef.current, screenRef.current].filter(Boolean);
    const fade = gsap.to(targets, {
      autoAlpha: 0,
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 0.3,
      ease: "power1.out",
    });

    return () => {
      fade.kill();
    };
  }, [stale]);

  // Focus: once the new page is visible, move keyboard / screen reader users
  // into it. Not on first load, and not if they already focused something in it.
  useEffect(() => {
    if (status !== "active" || enteredBy === null) return;

    const stage = stageRef.current;
    if (!stage || stage.contains(document.activeElement)) return;

    const target =
      contentRef.current?.querySelector<HTMLElement>("h1") ??
      scrollerRef.current;
    if (!target) return;

    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }, [status, enteredBy]);

  // Reads the ref only when called (in effects / handlers), never during render.
  const q = useCallback<Query>(
    (selector) =>
      Array.from(
        contentRef.current?.querySelectorAll<HTMLElement>(selector) ?? [],
      ),
    [],
  );

  const api = useMemo<StageApi>(
    () => ({ id, path, status, isTop, stageRef, scrollerRef, contentRef, q }),
    [id, path, status, isTop, q],
  );

  const isExiting = status === "exiting";

  return (
    <StageContext.Provider value={api}>
      {/* Frame: owned by the engine (fades stale pages), never animated by
          transitions. Same box as the stage. Inert while leaving (the stage
          inherits it), so a leaving page on top lets clicks through. */}
      <div
        ref={frameRef}
        data-stage-frame
        data-stale={stale || undefined}
        inert={isExiting}
        className="absolute inset-0"
      >
        {/* Stage: what transitions animate. Solid background is required:
          a stage is removed once the stage above it has fully entered. */}
        <div
          ref={stageRef}
          data-stage={status}
          data-path={path}
          data-transition={navigation?.transition}
          data-entered-with={enteredBy?.transition}
          className={cn(
            "absolute inset-0 overflow-hidden",
            site.stage.className,
          )}
        >
          {/* Scroller: each page scrolls on its own; the document never does */}
          <div
            ref={scrollerRef}
            data-scroller
            className="absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain"
          >
            {/* Content: the page itself */}
            <div
              ref={contentRef}
              className="relative w-full min-h-full contain-paint"
            >
              {children}
            </div>
          </div>

          {/* Layers from site/stage.tsx, as siblings of the scroller */}
          {site.stage.Layers && createElement(site.stage.Layers)}
        </div>
      </div>

      {/* Screen layers: portaled above every stage. Newer pages mount later,
          so their screen layers sit on top. Inert while leaving, like the
          frame; the host doesn't take pointer events. */}
      {site.stage.ScreenLayers &&
        screenHost &&
        createPortal(
          <div
            ref={screenRef}
            data-screen-layers-for={path}
            inert={isExiting}
            className="absolute inset-0"
          >
            {createElement(site.stage.ScreenLayers)}
          </div>,
          screenHost,
        )}
    </StageContext.Provider>
  );
};

// Hooks
export const useStage = () => {
  const context = useContext(StageContext);
  if (!context) throw new Error("useStage must be used inside a Stage");
  return context;
};

/**
 * useGSAP scoped to this page. Selector strings in tweens resolve inside the
 * page's content; `q()` does the same when you need the elements themselves;
 * `st()` points ScrollTriggers at this page's scroller.
 *
 * @example
 * useStageGSAP(({ st, q }) => {
 *   const [first, ...rest] = q(".card");
 *   gsap.from(rest, { y: 40, scrollTrigger: st({ trigger: first }) });
 * });
 */
export const useStageGSAP = (
  callback: (ctx: {
    st: (vars: ScrollTrigger.Vars) => ScrollTrigger.Vars;
    q: Query;
  }) => void | (() => void),
  dependencies: unknown[] = [],
) => {
  const { scrollerRef, contentRef, q } = useStage();

  useGSAP(
    () =>
      callback({
        st: (vars) => ({ scroller: scrollerRef.current!, ...vars }),
        q,
      }),
    { scope: contentRef, dependencies },
  );
};
