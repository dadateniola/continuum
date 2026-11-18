"use client";

import {
  useRef,
  useState,
  useMemo,
  useEffect,
  useCallback,
  useContext,
  createContext,
  createElement,
  useEffectEvent,
  useLayoutEffect,
} from "react";

// Types
import type { StageEntry, StageStatus } from "./engine";

// Imports
import Lenis from "lenis";
import { cn } from "@/utils/cn";
import { createPortal } from "react-dom";
import { useTransitionEngine } from "./engine";
import { prefersReducedMotion } from "./motion";
import { cancelFlights } from "./shared";
import { getViewportElements } from "./viewport";
import { useModalFocus, type ModalOptions } from "./focus";
import { gsap, ScrollTrigger } from "@/lib/gsap";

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
  /**
   * This page's portal slot (null until mounted): above the content, below
   * the layers, inside the stage. `<StagePortal>` renders into it.
   */
  portal: HTMLElement | null;
  /**
   * Marks a modal as open until the returned function is called: while any
   * is open, the page content is inert and doesn't scroll. Use
   * `useStageModal(isOpen)` rather than calling it directly.
   */
  registerModal: () => () => void;
  /**
   * Transition that brought this page in (null on first load). Lets an intro
   * skip what the transition already animated (a shared element landing).
   */
  enteredWith: string | null;
  /**
   * Calls back once this page is visible enough for its intro: the
   * transition's `reveal` point, the end of its enter, or (first load) once
   * no loader holds the intro. At once if that's already happened. Use
   * `useStageIntro` rather than calling it directly.
   */
  onReveal: (callback: () => void) => () => void;
  /** This page's smooth scroll (null with `smoothScroll: false`). */
  lenisRef: React.RefObject<Lenis | null>;
  /**
   * Runs `callback` once the stage's own elements exist (at once if they
   * do). A page's layout effects run before its Stage attaches its refs, so
   * page hooks wait for this. Returns a cancel function.
   */
  whenMounted: (callback: () => void) => () => void;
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

/**
 * Where each path was scrolled when it was last left. Back/Forward restores
 * it; links always start at the top (every visit is a new stage).
 */
const scrollPositions = new Map<string, number>();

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
  /** This page's smooth scroll, if the site uses it. */
  const lenisRef = useRef<Lenis | null>(null);

  // Reveal: the moment the page's own intro may start (see onReveal)
  const revealedRef = useRef(false);
  const revealListenersRef = useRef(new Set<() => void>());

  const reveal = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    revealListenersRef.current.forEach((listener) => listener());
    revealListenersRef.current.clear();
  }, []);

  const onReveal = useCallback((callback: () => void) => {
    if (revealedRef.current) {
      callback();
      return () => {};
    }
    revealListenersRef.current.add(callback);
    return () => {
      revealListenersRef.current.delete(callback);
    };
  }, []);

  // First load: reveal once nothing (a loader) holds the intro. Passive
  // effect: every loader has taken its hold in a layout effect by now.
  useEffect(() => {
    if (enteredBy !== null) return;
    return onIntroReady(reveal);
  }, [enteredBy, onIntroReady, reveal]);

  // Page hooks that ran before this stage's refs existed (useStageLayoutEffect)
  const mountedRef = useRef(false);
  const pendingRef = useRef(new Set<() => void>());

  const whenMounted = useCallback((callback: () => void) => {
    if (mountedRef.current) {
      callback();
      return () => {};
    }
    pendingRef.current.add(callback);
    return () => {
      pendingRef.current.delete(callback);
    };
  }, []);

  // Back/Forward: put the page back where it was left, before its enter
  // animation (and Lenis, which reads the position it starts at) runs.
  useLayoutEffect(() => {
    if (!enteredBy?.ctx.traverse) return;
    const saved = scrollPositions.get(path);
    if (saved !== undefined && scrollerRef.current) {
      scrollerRef.current.scrollTop = saved;
    }
    // Mount only: a stage's path and entering navigation never change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refs are attached now: run the page's waiting hooks (ScrollTriggers see
  // the restored position; intros set their starting state), all before the
  // enter animation below measures anything.
  useLayoutEffect(() => {
    mountedRef.current = true;
    const pending = [...pendingRef.current];
    pendingRef.current.clear();
    pending.forEach((callback) => callback());

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Smooth scroll: one Lenis per page, on its own scroller, driven by GSAP's
  // ticker (so ScrollTrigger and Lenis update on the same frame).
  const smoothScroll = site.smoothScroll;
  useLayoutEffect(() => {
    if (smoothScroll === false) return;

    const lenis = new Lenis({
      ...smoothScroll,
      wrapper: scrollerRef.current!,
      content: contentRef.current!,
      autoRaf: false,
    });
    const tick = (time: number) => lenis.raf(time * 1000);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    lenisRef.current = lenis;

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [smoothScroll]);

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
      scrollPositions.set(path, scroller.scrollTop);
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

    // Contexts are scoped to the stage: selector strings ("h1") passed to
    // gsap inside a transition only match inside this stage.
    if (status === "entering") {
      const context = gsap.context(() => {
        anims.push(transition.enter(els, navigation.ctx));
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
    // continues from wherever this one left the stage. Shared element
    // flights into this page end with its enter.
    return () => {
      anims.forEach((anim) => anim.kill());
      if (status === "entering") cancelFlights(stage);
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

  // Open modals: while any is open, the content is inert and doesn't scroll
  const [openModals, setOpenModals] = useState(0);
  /** What had focus before the first modal opened; gets it back after. */
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  /** Same count, readable at once (state updaters must stay pure). */
  const openModalsRef = useRef(0);

  const registerModal = useCallback(() => {
    if (
      openModalsRef.current === 0 &&
      document.activeElement instanceof HTMLElement
    ) {
      restoreFocusRef.current = document.activeElement;
    }
    openModalsRef.current += 1;
    setOpenModals((count) => count + 1);

    return () => {
      openModalsRef.current -= 1;
      setOpenModals((count) => count - 1);
    };
  }, []);
  const isLocked = openModals > 0;

  // Smooth scroll runs only on the page in use: not while it's entering or
  // leaving, and not under a modal.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (status === "active" && !isLocked) lenis.start();
    else lenis.stop();
  }, [status, isLocked]);

  // Last modal closed: once the content is no longer inert (it can't take
  // focus before), return focus to what opened it. Not if the page is leaving.
  useEffect(() => {
    if (isLocked || !restoreFocusRef.current) return;
    if (status !== "exiting") restoreFocusRef.current.focus();
    restoreFocusRef.current = null;
  }, [isLocked, status]);

  // Reads the ref only when called (in effects / handlers), never during render.
  const q = useCallback<Query>(
    (selector) =>
      Array.from(
        contentRef.current?.querySelectorAll<HTMLElement>(selector) ?? [],
      ),
    [],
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

// Hooks
export const useStage = () => {
  const context = useContext(StageContext);
  if (!context) throw new Error("useStage must be used inside a Stage");
  return context;
};

/**
 * Renders a page's own modals, sheets and floating buttons into its portal
 * slot: above the page content (whatever z-index the content uses), below
 * the stage layers, and inside the stage, so it moves, clips and dims with
 * every transition. Position children with `absolute` (the slot fills the
 * stage, which fills the screen). UI that must stay put across pages
 * belongs in the app shell instead.
 *
 * @example
 * <StagePortal>
 *   <div role="dialog" aria-modal="true" className="absolute inset-0">…</div>
 * </StagePortal>
 */
export const StagePortal = ({ children }: { children: React.ReactNode }) => {
  const { portal } = useStage();
  return portal ? createPortal(children, portal) : null;
};

/**
 * Modal behaviour for something in `<StagePortal>`. While `isOpen`:
 * - the page's content is inert (no clicks, no focus) and doesn't scroll;
 * - focus moves into `ref` (its first focusable element) and Tab / Shift+Tab
 *   stay inside it, even past the edges of the page (navbar, etc.);
 * - Escape calls `onClose`.
 * When the last modal closes, focus returns to what had it before.
 * Several modals can be open at once. For UI outside the pages (app shell
 * menus and sheets), use `useViewportModal`.
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null);
 * useStageModal(isOpen, { ref, onClose: () => setIsOpen(false) });
 */
export const useStageModal = (
  isOpen: boolean,
  { ref, onClose }: ModalOptions = {},
) => {
  const { registerModal } = useStage();

  // Lock the page while open
  useEffect(() => {
    if (isOpen) return registerModal();
  }, [isOpen, registerModal]);

  useModalFocus(isOpen, { ref, onClose });
};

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
