"use client";

import {
  useRef,
  useMemo,
  useEffect,
  useContext,
  createContext,
  useLayoutEffect,
} from "react";

// Types
import type { StageEntry, StageStatus } from "./engine";

// Imports
import { cn } from "@/utils/cn";
import { useTransitionEngine } from "./engine";
import { resolveTransition } from "./routing";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

// Type Definitions
type StageApi = {
  id: number;
  path: string;
  status: StageStatus;
  isTop: boolean;
  stageRef: React.RefObject<HTMLDivElement | null>;
  scrollerRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  layersRef: React.RefObject<Record<string, HTMLDivElement | null>>;
};

// Context
const StageContext = createContext<StageApi | null>(null);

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
  const { id, path, from, to, status } = entry;
  const { dispatch, site } = useTransitionEngine();

  // Refs
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<Record<string, HTMLDivElement | null>>({});

  // The (from → to) pair currently driving this stage, if any
  const pair = useMemo(() => {
    if (status === "entering") return { from, to: path };
    if (status === "exiting" && to) return { from: path, to };
    return null;
  }, [status, from, to, path]);

  const transitionName = pair
    ? resolveTransition(site, pair.from, pair.to).name
    : undefined;

  // Lifecycle: each stage runs its own enter / exit
  useLayoutEffect(() => {
    const layers = Object.fromEntries(
      Object.entries(layersRef.current).filter(([, el]) => el),
    ) as Record<string, HTMLDivElement>;

    const els = {
      stage: stageRef.current!,
      scroller: scrollerRef.current!,
      content: contentRef.current!,
      layers,
    };

    if (status === "active") {
      // Inline styles only live for the duration of a transition.
      gsap.set([els.stage, ...Object.values(layers)], { clearProps: "all" });
      // Triggers created while the stage was transformed measured wrong.
      ScrollTrigger.refresh();
      return;
    }

    if (!pair) return;

    const { transition } = resolveTransition(site, pair.from, pair.to);
    let anim: gsap.core.Animation;

    if (status === "entering") {
      const done = () => dispatch({ type: "ENTERED", id });
      anim = transition.enter(els, pair);

      // A zero-duration animation (reduced motion) may already be complete.
      if (anim.progress() === 1) done();
      else anim.eventCallback("onComplete", done);
    } else {
      anim = transition.exit(els, pair, () =>
        dispatch({ type: "EXITED", id }),
      );
    }

    // Kill (not revert) on status change or unmount: the next animation
    // continues from wherever this one left the stage.
    return () => {
      anim.kill();
    };
  }, [status, id, pair, site, dispatch]);

  // Focus: once the new page is visible, move keyboard / screen reader users
  // into it. Not on first load, and not if they already focused something in it.
  useEffect(() => {
    if (status !== "active" || from === null) return;

    const stage = stageRef.current;
    if (!stage || stage.contains(document.activeElement)) return;

    const target =
      contentRef.current?.querySelector<HTMLElement>("h1") ??
      scrollerRef.current;
    if (!target) return;

    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }, [status, from]);

  const api = useMemo<StageApi>(
    () => ({
      id,
      path,
      status,
      isTop,
      stageRef,
      scrollerRef,
      contentRef,
      layersRef,
    }),
    [id, path, status, isTop],
  );

  const isExiting = status === "exiting";

  return (
    <StageContext.Provider value={api}>
      {/* Stage: what transitions animate. Solid background is required:
          a stage is removed once the stage above it has fully entered. */}
      <div
        ref={stageRef}
        data-stage={status}
        data-path={path}
        data-transition={transitionName}
        inert={isExiting}
        aria-hidden={isExiting || undefined}
        className={cn("absolute inset-0 overflow-hidden", site.stage.className)}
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

        {/* Layers from site/stage.ts, as siblings of the scroller */}
        {Object.entries(site.stage.layers ?? {}).map(([name, className]) => (
          <div
            key={name}
            ref={(el) => {
              layersRef.current[name] = el;
            }}
            data-layer={name}
            aria-hidden
            className={className}
          />
        ))}
      </div>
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
 * useGSAP scoped to this page. Selectors resolve inside the page's content,
 * and `st()` points ScrollTriggers at this page's scroller.
 *
 * @example
 * useStageGSAP(({ st }) => {
 *   gsap.from(".card", { y: 40, scrollTrigger: st({ trigger: ".cards" }) });
 * });
 */
export const useStageGSAP = (
  callback: (ctx: {
    st: (vars: ScrollTrigger.Vars) => ScrollTrigger.Vars;
  }) => void | (() => void),
  dependencies: unknown[] = [],
) => {
  const { scrollerRef, contentRef } = useStage();

  useGSAP(
    () =>
      callback({
        st: (vars) => ({ scroller: scrollerRef.current!, ...vars }),
      }),
    { scope: contentRef, dependencies },
  );
};
