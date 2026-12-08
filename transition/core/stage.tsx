"use client";

// One page on screen: its stage elements, its enter / exit / interrupt, and
// everything that belongs to it alone (scroll, reveal, modals, portal).
// The features live in small files next to this one; this file wires them
// together in the order they must run.

import {
  useRef,
  useState,
  useMemo,
  useEffect,
  useCallback,
  createElement,
  useLayoutEffect,
} from "react";

// Types
import type { StageEntry, StageStatus } from "./navigation";
import type { EnterContext } from "../types";
import type { StageApi, Query } from "./stage-context";

// Imports
import { cn } from "@/utils/cn";
import { createPortal } from "react-dom";
import { useTransitionEngine } from "./provider";
import { prefersReducedMotion } from "../motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { StageContext } from "./stage-context";
import { useMountQueue } from "./mount-queue";
import { useStageModals } from "./stage-modals";
import { useStageReveal } from "./stage-reveal";
import { collectLayers, getViewportElements } from "./elements";
import {
  scrollStage,
  rememberScroll,
  useScrollRestore,
  useSmoothScroll,
  useSmoothScrollRunning,
} from "./stage-scroll";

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
  const { id, path, status, previous, enteredBy, exitingBy, stale } = entry;
  const { dispatch, site, screenHost, viewport, onIntroReady } =
    useTransitionEngine();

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

  // The order below is the order things happen on mount:
  // 1. the reveal signal (and, on first load, waiting for the intro gate);
  const { reveal, onReveal } = useStageReveal({
    isFirstLoad: enteredBy === null,
    onIntroReady,
  });

  // 2. Back/Forward puts the page where it was left;
  useScrollRestore({
    path,
    traverse: Boolean(enteredBy?.ctx.traverse),
    scrollerRef,
  });

  // 3. the page's own hooks run (they queued: refs didn't exist yet);
  const { whenMounted } = useMountQueue();

  // 4. smooth scroll starts from that position;
  const lenisRef = useSmoothScroll({
    options: site.smoothScroll,
    scrollerRef,
    contentRef,
  });

  // 5. the transition runs (enter or exit), measuring all of the above.
  // The navigation currently moving this stage, if any
  const navigation =
    status === "entering" ? enteredBy : status === "exiting" ? exitingBy : null;

  // Lifecycle: each stage runs its own enter / exit
  useLayoutEffect(() => {
    const stage = stageRef.current!;
    const scroller = scrollerRef.current!;
    const content = contentRef.current!;

    // Cut off mid-enter: was entering, now leaving, and the enter never ended.
    const lastStatus = lastStatusRef.current;
    const interrupted =
      status === "exiting" &&
      lastStatus === "entering" &&
      !enterDoneRef.current;
    lastStatusRef.current = status;

    // Leaving: remember the scroll position for Back/Forward, and show the
    // page's content if it was cut off before its intro started.
    if (status === "exiting" && lastStatus !== "exiting") {
      rememberScroll(path, scroller);
      reveal();
    }

    if (status === "active") {
      // First load starts active: its reveal waits for the intro gate
      if (enteredBy !== null) reveal();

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
      viewport: getViewportElements(viewport),
      previous:
        status === "entering" && previous !== null
          ? (viewport?.querySelector<HTMLDivElement>(
              `[data-stage-id="${previous}"]`,
            ) ?? null)
          : null,
    };

    const transition = navigation.definition;
    const anims: gsap.core.Animation[] = [];
    /** What the enter asked to run when it stops (`ctx.onEnd`). */
    const endCallbacks: (() => void)[] = [];

    // Contexts are scoped to the stage: selector strings ("h1") passed to
    // gsap inside a transition only match inside this stage.
    if (status === "entering") {
      const ctx: EnterContext = {
        ...navigation.ctx,
        onEnd: (callback) => endCallbacks.push(callback),
      };
      const context = gsap.context(() => {
        anims.push(transition.enter(els, ctx));
      }, stage);

      // Reverted once the page is active. Not a takeover's: it moves UI
      // outside the page (the viewport, a menu), whose "before" state is
      // the menu-open one, so it leaves everything at rest itself.
      if (!navigation.isTakeover) enterContextsRef.current.push(context);

      // Fires straight away if already complete (zero duration under reduced
      // motion), never if killed. Unlike eventCallback("onComplete"), it
      // doesn't replace an onComplete the transition set itself.
      anims[0].then(() => {
        enterDoneRef.current = true;
        reveal();
        dispatch({ type: "ENTERED", id });
      });

      // The page's intro starts at the transition's reveal point (at once
      // under reduced motion), else when enter ends (above).
      if (prefersReducedMotion() || transition.reveal === 0) {
        reveal();
      } else if (transition.reveal !== undefined) {
        anims.push(gsap.delayedCall(transition.reveal, reveal));
      }
    } else {
      gsap.context(() => {
        // The transition that brought the page in tidies up what its enter
        // left half-done, alongside the new exit.
        if (interrupted && enteredBy) {
          const cleanup = enteredBy.definition.interrupt?.(els, enteredBy.ctx);
          if (cleanup) anims.push(cleanup);
        }

        // No exit: the page waits as it is (an empty timeline ends at once)
        const exit =
          transition.exit?.(
            els,
            {
              ...navigation.ctx,
              interrupted,
              enteredWith: enteredBy?.transition ?? null,
            },
            () => dispatch({ type: "EXITED", id }),
          ) ?? gsap.timeline();
        anims.push(exit);

        // A page leaving above the new one ("under") is removed once its
        // exit ends, so calling done() is optional there.
        exit.then(() => dispatch({ type: "EXIT_COMPLETE", id }));
      }, stage);
    }

    // Kill (not revert) on status change or unmount: the next animation
    // continues from wherever this one left the stage. An enter stopping
    // (finished, cut off, or undone) runs its onEnd callbacks.
    return () => {
      anims.forEach((anim) => anim.kill());
      endCallbacks.forEach((callback) => callback());
    };
  }, [
    status,
    id,
    path,
    previous,
    navigation,
    enteredBy,
    site,
    viewport,
    dispatch,
    reveal,
  ]);

  // Stale: an older page left behind by a newer navigation. Fade it out so it
  // can't show through transitions that don't cover the screen (the slider's
  // gaps). Its exit keeps running underneath; removal is unchanged.
  useLayoutEffect(() => {
    if (!stale) return;

    // Its screen layers too: they live outside the frame.
    const targets = [frameRef.current, screenRef.current].filter(Boolean);
    const fade = gsap.to(targets, {
      autoAlpha: 0,
      duration: prefersReducedMotion() ? 0 : 0.3,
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

  // Portal slot (state: StagePortal re-renders into it once it exists)
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);

  // Modals inside the page: lock it while any is open
  const { registerModal, isLocked } = useStageModals(status);

  // Smooth scroll only while the page is in use and unlocked
  useSmoothScrollRunning(lenisRef, status === "active" && !isLocked);

  // Reads the ref only when called (in effects / handlers), never during render.
  const q = useCallback<Query>(
    (selector) =>
      Array.from(
        contentRef.current?.querySelectorAll<HTMLElement>(selector) ?? [],
      ),
    [],
  );

  // Reads the refs only when called, like q.
  const scrollTo = useCallback<StageApi["scrollTo"]>(
    (target, options) =>
      scrollStage(lenisRef.current, scrollerRef.current, target, options),
    [lenisRef],
  );

  const api = useMemo<StageApi>(
    () => ({
      id,
      path,
      status,
      isTop,
      portal,
      registerModal,
      enteredWith: enteredBy?.transition ?? null,
      onReveal,
      scrollTo,
      lenisRef,
      whenMounted,
      stageRef,
      scrollerRef,
      contentRef,
      q,
    }),
    [
      id,
      path,
      status,
      isTop,
      portal,
      registerModal,
      enteredBy,
      onReveal,
      scrollTo,
      lenisRef,
      whenMounted,
      q,
    ],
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
          data-stage-id={id}
          data-path={path}
          data-transition={navigation?.transition}
          data-entered-with={enteredBy?.transition}
          className={cn(
            "absolute inset-0 overflow-hidden",
            site.stage.className,
          )}
        >
          {/* Scroller: each page scrolls on its own; the document never does.
              Isolated, so z-indexes in the content can't rise above the
              portal slot. Inert and still while a modal is open. */}
          <div
            ref={scrollerRef}
            data-scroller
            inert={isLocked || undefined}
            className={cn(
              "absolute inset-0 isolate overflow-x-hidden overscroll-contain",
              isLocked ? "overflow-y-hidden" : "overflow-y-auto",
            )}
          >
            {/* Content: the page itself */}
            <div
              ref={contentRef}
              className="relative w-full min-h-full contain-paint"
            >
              {children}
            </div>
          </div>

          {/* Portal slot: the page's own modals, sheets, floating buttons
              (<StagePortal>). Above the content, below the layers (so an
              overlay dims them; z-index can change that), and inside the
              stage, so they move with every transition. Click-through,
              except for its children. */}
          <div
            ref={setPortal}
            data-stage-portal
            className="absolute inset-0 pointer-events-none *:pointer-events-auto"
          />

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
