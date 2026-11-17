"use client";

import { usePathname } from "next/navigation";
import {
  useRef,
  useMemo,
  useEffect,
  useState,
  useReducer,
  useContext,
  useCallback,
  createContext,
  useLayoutEffect,
} from "react";

// Types
import type {
  SiteConfig,
  PageTransition,
  TransitionOrder,
  TransitionContext,
} from "./types";

// Imports
import { cn } from "@/utils/cn";
import { createTransitionContext, resolveTransition } from "./routing";
import { REDUCED_MOTION, getTransition } from "./motion";

// Type Definitions
export type StageStatus = "entering" | "active" | "exiting";

/** One navigation, worked out once when it starts. */
export type Navigation = {
  ctx: TransitionContext;
  /** Transition name, resolved once: every page this navigation moves uses it. */
  transition: string;
  /**
   * The transition itself, resolved once. (A takeover's transition lives in
   * a component, not in the site's library, so the name alone can't find it.)
   */
  definition: PageTransition;
  /** Where the new page goes: on top, or directly beneath the current page. */
  order: TransitionOrder;
  /**
   * Run by UI outside the pages (`useNavigationTakeover`). Its animations
   * aren't reverted when the page becomes active: the takeover leaves things
   * at rest itself.
   */
  isTakeover: boolean;
};

type Takeover = { name: string; transition: PageTransition };
type NavigationListener = (navigation: Navigation) => void;

export type StageEntry = {
  /** Unique per visit, not per path: the same path can be mounted twice. */
  id: number;
  path: string;
  status: StageStatus;
  /** The navigation that brought this page in (null on first load). */
  enteredBy: Navigation | null;
  /** Id of the page that was on top when this one was navigated to. */
  previous: number | null;
  /** The navigation that made this page leave (null until it leaves). */
  exitingBy: Navigation | null;
  /**
   * Left behind: already leaving and below the page a newer navigation is
   * leaving from. The engine fades it out so it can't show through gaps.
   */
  stale: boolean;
};

type EngineState = {
  /** Bottom → top: array order is stacking order (and DOM order). */
  entries: StageEntry[];
  seq: number;
};

type EngineAction =
  | { type: "NAVIGATE"; navigation: Navigation; maxStages: number }
  | { type: "ENTERED"; id: number }
  | { type: "EXITED"; id: number }
  | { type: "EXIT_COMPLETE"; id: number };

type EngineContextValue = {
  state: EngineState;
  dispatch: React.Dispatch<EngineAction>;
  site: SiteConfig;
  /** Where stages portal their screen layers (null until the host mounts). */
  screenHost: HTMLElement | null;
  setScreenHost: (element: HTMLElement | null) => void;
  /** The box all stages sit in (null until mounted). */
  viewport: HTMLDivElement | null;
  setViewport: (element: HTMLDivElement | null) => void;
  /** UI that owns navigations while active; the latest registered wins. */
  registerTakeover: (takeover: Takeover) => () => void;
  /** Name of the takeover that would run now, if any (debug panel). */
  getTakeoverName: () => string | null;
  /** Called with every navigation as it starts. */
  onNavigationStart: (listener: NavigationListener) => () => void;
  /** While any is open, the whole viewport is inert. */
  registerViewportModal: () => () => void;
  isViewportLocked: boolean;
  /**
   * Holds the first page's intro until the returned function is called (a
   * loader covering the first paint). `useIntroHold` wraps it.
   */
  holdIntro: () => () => void;
  /** Calls back once nothing holds the intro (at once if nothing does). */
  onIntroReady: (callback: () => void) => () => void;
};

// Helpers
/**
 * The page the latest navigation brought in. Ids only grow, so it's the
 * highest id, wherever it sits in the stack ("under" puts it below others).
 */
export const newestEntry = (entries: StageEntry[]) =>
  entries.reduce<StageEntry | undefined>(
    (newest, entry) => (!newest || entry.id > newest.id ? entry : newest),
    undefined,
  );

// Reducer
const createInitialState = (path: string): EngineState => ({
  // First load shows the page without an enter animation.
  entries: [
    {
      id: 0,
      path,
      status: "active",
      previous: null,
      enteredBy: null,
      exitingBy: null,
      stale: false,
    },
  ],
  seq: 0,
});

const engineReducer = (
  state: EngineState,
  action: EngineAction,
): EngineState => {
  switch (action.type) {
    case "NAVIGATE": {
      const { navigation } = action;
      const path = navigation.ctx.to.path;
      const current = newestEntry(state.entries);
      if (current?.path === path) return state;

      const id = state.seq + 1;
      const entry: StageEntry = {
        id,
        path,
        status: "entering",
        previous: current?.id ?? null,
        enteredBy: navigation,
        exitingBy: null,
        stale: false,
      };

      // Pages below the one being left are older pages still on their way
      // out. Whatever this navigation does, they're no longer meant to be
      // seen: mark them stale (faded out by their Stage). Pages above it
      // (leaving through an "under" exit) keep animating.
      const currentAt = state.entries.findIndex((e) => e.id === current?.id);

      // Everything that isn't already leaving starts leaving, through this
      // navigation.
      let entries = state.entries.map((existing, i) => {
        const left =
          existing.status === "exiting"
            ? existing
            : {
                ...existing,
                status: "exiting" as const,
                exitingBy: navigation,
              };
        return i < currentAt && !left.stale ? { ...left, stale: true } : left;
      });

      // "over": on top of everything. "under": directly beneath the current
      // page (not beneath everything), so anything older stays hidden.
      const at =
        navigation.order === "under" && current
          ? entries.findIndex((existing) => existing.id === current.id)
          : entries.length;
      entries.splice(at, 0, entry);

      // Too many mounted: drop the oldest, never the new page.
      while (entries.length > action.maxStages) {
        const oldest = entries.reduce((a, b) => (b.id < a.id ? b : a));
        entries = entries.filter((existing) => existing !== oldest);
      }

      return { entries, seq: id };
    }

    case "ENTERED": {
      const at = state.entries.findIndex((entry) => entry.id === action.id);
      const entry = state.entries[at];

      // Interrupted entries are no longer the newest: ignore their late signal.
      if (!entry || entry.id !== state.seq || entry.status !== "entering") {
        return state;
      }

      // The new page now covers everything below it: drop those. Pages above
      // it (leaving through an "under" transition) stay until their exit ends.
      return {
        ...state,
        entries: [
          { ...entry, status: "active" },
          ...state.entries.slice(at + 1),
        ],
      };
    }

    case "EXITED": {
      return {
        ...state,
        entries: state.entries.filter((entry) => entry.id !== action.id),
      };
    }

    case "EXIT_COMPLETE": {
      // A finished exit only matters above the newest page: that page is no
      // longer covering it. Below, the page above removes it once it's in.
      const newest = newestEntry(state.entries);
      const at = state.entries.findIndex((entry) => entry.id === action.id);
      const newestAt = state.entries.findIndex((e) => e.id === newest?.id);
      if (at === -1 || at < newestAt) return state;

      return {
        ...state,
        entries: state.entries.filter((entry) => entry.id !== action.id),
      };
    }

    default:
      return state;
  }
};

// Context
const EngineContext = createContext<EngineContextValue | null>(null);

// Provider
export const TransitionProvider = ({
  site,
  children,
}: {
  site: SiteConfig;
  children: React.ReactNode;
}) => {
  const pathname = usePathname();
  const [state, dispatch] = useReducer(
    engineReducer,
    pathname,
    createInitialState,
  );

  const maxStages = site.maxStages ?? 4;

  /** When the last Back/Forward happened (-Infinity: none pending). */
  const traverseAtRef = useRef(-Infinity);
  /** Path on top of the stack, for the next navigation's `from`. */
  const topPathRef = useRef(pathname);
  /** Active takeovers, oldest first. */
  const takeoversRef = useRef<Takeover[]>([]);
  /** useNavigationStart listeners. */
  const listenersRef = useRef(new Set<NavigationListener>());

  // Back/Forward detection. Next renders the new page from the Navigation
  // API's "navigate" event, before "popstate", so listen there when the
  // browser has it (capture: before Next's own listener). A link click is a
  // "push" and clears it; Next's own "replace" calls are ignored.
  useEffect(() => {
    const nav = (window as { navigation?: EventTarget }).navigation;

    if (!nav) {
      const onPopState = () => (traverseAtRef.current = performance.now());
      window.addEventListener("popstate", onPopState, { capture: true });
      return () =>
        window.removeEventListener("popstate", onPopState, { capture: true });
    }

    const onNavigate = (event: Event) => {
      const { navigationType } = event as Event & { navigationType?: string };
      if (navigationType === "traverse") {
        traverseAtRef.current = performance.now();
      } else if (navigationType === "push") {
        traverseAtRef.current = -Infinity;
      }
    };

    nav.addEventListener("navigate", onNavigate, { capture: true });
    return () =>
      nav.removeEventListener("navigate", onNavigate, { capture: true });
  }, []);

  // Layout effect: the new stage mounts (and its enter animation sets its
  // starting state) before the browser paints the new route.
  useLayoutEffect(() => {
    const from = topPathRef.current;
    if (from === pathname) return;

    // Only a recent Back/Forward counts (a hash-only one changes no page).
    const traverse = performance.now() - traverseAtRef.current < 1000;
    traverseAtRef.current = -Infinity;
    topPathRef.current = pathname;

    const ctx = createTransitionContext(site, from, pathname, traverse);

    // Who runs it: UI that has taken navigations over (a menu that's open),
    // else reduced motion's fallback, else the site's rules. Reduced motion
    // doesn't replace a takeover (it has to close its UI); it gets
    // `ctx.reducedMotion` and finishes at once.
    const takeover = takeoversRef.current.at(-1);
    const name = takeover
      ? takeover.name
      : ctx.reducedMotion
        ? (site.reducedMotion ?? REDUCED_MOTION)
        : resolveTransition(site, ctx).name;
    const definition = takeover
      ? takeover.transition
      : getTransition(site, name);

    const navigation: Navigation = {
      ctx,
      transition: name,
      definition,
      order: definition.order ?? "over",
      isTakeover: Boolean(takeover),
    };

    listenersRef.current.forEach((listener) => listener(navigation));

    dispatch({ type: "NAVIGATE", navigation, maxStages });
  }, [pathname, maxStages, site]);

  const [screenHost, setScreenHost] = useState<HTMLElement | null>(null);
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);

  const registerTakeover = useCallback((takeover: Takeover) => {
    takeoversRef.current = [...takeoversRef.current, takeover];
    return () => {
      takeoversRef.current = takeoversRef.current.filter(
        (item) => item !== takeover,
      );
    };
  }, []);

  const getTakeoverName = useCallback(
    () => takeoversRef.current.at(-1)?.name ?? null,
    [],
  );

  const onNavigationStart = useCallback((listener: NavigationListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);

  // Viewport modals: while any is open, every page is inert
  const [viewportModals, setViewportModals] = useState(0);
  const registerViewportModal = useCallback(() => {
    setViewportModals((count) => count + 1);
    return () => setViewportModals((count) => count - 1);
  }, []);

  // First-load intro gate: loaders hold it; the first page's intro waits.
  const introHoldsRef = useRef(0);
  const introListenersRef = useRef(new Set<() => void>());

  const holdIntro = useCallback(() => {
    introHoldsRef.current += 1;
    let released = false;

    return () => {
      if (released) return;
      released = true;
      introHoldsRef.current -= 1;

      // Next frame, and only if still free: in Strict Mode a hold is
      // released and taken again at once, which mustn't open the gate.
      requestAnimationFrame(() => {
        if (introHoldsRef.current > 0) return;
        const listeners = [...introListenersRef.current];
        introListenersRef.current.clear();
        listeners.forEach((listener) => listener());
      });
    };
  }, []);

  const onIntroReady = useCallback((callback: () => void) => {
    if (introHoldsRef.current === 0) {
      callback();
      return () => {};
    }
    introListenersRef.current.add(callback);
    return () => {
      introListenersRef.current.delete(callback);
    };
  }, []);

  const value = useMemo(
    () => ({
      state,
      dispatch,
      site,
      screenHost,
      setScreenHost,
      viewport,
      setViewport,
      registerTakeover,
      getTakeoverName,
      onNavigationStart,
      registerViewportModal,
      isViewportLocked: viewportModals > 0,
      holdIntro,
      onIntroReady,
    }),
    [
      state,
      site,
      screenHost,
      viewport,
      registerTakeover,
      getTakeoverName,
      onNavigationStart,
      registerViewportModal,
      viewportModals,
      holdIntro,
      onIntroReady,
    ],
  );

  return (
    <EngineContext.Provider value={value}>{children}</EngineContext.Provider>
  );
};

// Hook
export const useTransitionEngine = () => {
  const context = useContext(EngineContext);
  if (!context) {
    throw new Error(
      "useTransitionEngine must be used inside TransitionProvider",
    );
  }
  return context;
};

/**
 * Where screen layers (`ScreenLayers` in site/stage) render: one fixed box
 * above every stage. Place it in the app shell; its position in the tree and
 * its z-index decide what screen layers cover (e.g. above the navbar or not).
 */
export const ScreenLayerHost = ({ className }: { className?: string }) => {
  const { setScreenHost } = useTransitionEngine();

  return (
    <div
      ref={setScreenHost}
      data-screen-layers
      className={cn("fixed inset-0 pointer-events-none", className)}
    />
  );
};
