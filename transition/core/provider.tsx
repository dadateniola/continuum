"use client";

// The engine's root: holds the stack of pages, works out each navigation
// as the URL changes, and shares both with the stages and the hooks.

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
import type { SiteConfig } from "../types";
import type { ResolvedSite } from "./site";
import type {
  Takeover,
  EngineState,
  EngineAction,
  NavigationListener,
} from "./navigation";

// Imports
import { classNames, EngineStyles } from "./styles";
import { resolveSite } from "./site";
import { useIntroGate } from "./intro-gate";
import { createTransitionContext } from "./routing";
import {
  engineReducer,
  createNavigation,
  createInitialState,
} from "./navigation";

// Type Definitions
type EngineContextValue = {
  state: EngineState;
  dispatch: React.Dispatch<EngineAction>;
  /** The site config, with its defaults filled in. */
  site: ResolvedSite;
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

// Context
const EngineContext = createContext<EngineContextValue | null>(null);

// Provider
export const TransitionProvider = ({
  site: config,
  children,
}: {
  site: SiteConfig;
  children: React.ReactNode;
}) => {
  const pathname = usePathname();
  // Defaults filled in once (a stable object: stages memoise on it)
  const site = useMemo(() => resolveSite(config), [config]);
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

    // Who runs it: see createNavigation
    const navigation = createNavigation(site, ctx, takeoversRef.current.at(-1));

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
  const { holdIntro, onIntroReady } = useIntroGate();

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
    <EngineContext.Provider value={value}>
      <EngineStyles />
      {children}
    </EngineContext.Provider>
  );
};

// Hook
/** The engine, or null outside TransitionProvider (engine use only). */
export const useOptionalTransitionEngine = () => useContext(EngineContext);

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
 * Where screen layers (`ScreenLayers` in the stage config) render: one fixed box
 * above every stage. Place it in the app shell; its position in the tree and
 * its z-index decide what screen layers cover (e.g. above the navbar or not).
 */
export const ScreenLayerHost = ({ className }: { className?: string }) => {
  const { setScreenHost } = useTransitionEngine();

  return (
    <div
      ref={setScreenHost}
      data-screen-layers
      className={classNames(className)}
    />
  );
};
