"use client";

import { usePathname } from "next/navigation";
import {
  useRef,
  useMemo,
  useEffect,
  useReducer,
  useContext,
  createContext,
  useLayoutEffect,
} from "react";

// Types
import type { SiteConfig, TransitionContext } from "./types";

// Imports
import { createTransitionContext, resolveTransition } from "./routing";

// Type Definitions
export type StageStatus = "entering" | "active" | "exiting";

/** One navigation, worked out once when it starts. */
export type Navigation = {
  ctx: TransitionContext;
  /** Transition name, resolved once: every page this navigation moves uses it. */
  transition: string;
};

export type StageEntry = {
  /** Unique per visit, not per path: the same path can be mounted twice. */
  id: number;
  path: string;
  status: StageStatus;
  /** The navigation that brought this page in (null on first load). */
  enteredBy: Navigation | null;
  /** The navigation that made this page leave (null until it leaves). */
  exitingBy: Navigation | null;
};

type EngineState = {
  entries: StageEntry[];
  seq: number;
};

type EngineAction =
  | { type: "NAVIGATE"; navigation: Navigation; maxStages: number }
  | { type: "ENTERED"; id: number }
  | { type: "EXITED"; id: number };

type EngineContextValue = {
  state: EngineState;
  dispatch: React.Dispatch<EngineAction>;
  site: SiteConfig;
};

// Reducer
const createInitialState = (path: string): EngineState => ({
  // First load shows the page without an enter animation.
  entries: [
    { id: 0, path, status: "active", enteredBy: null, exitingBy: null },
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
      const top = state.entries.at(-1);
      if (top?.path === path) return state;

      const id = state.seq + 1;

      // Everything that isn't already leaving starts leaving, through this
      // navigation.
      let entries = state.entries.map((entry) =>
        entry.status === "exiting"
          ? entry
          : { ...entry, status: "exiting" as const, exitingBy: navigation },
      );

      entries.push({
        id,
        path,
        status: "entering",
        enteredBy: navigation,
        exitingBy: null,
      });

      if (entries.length > action.maxStages) {
        entries = entries.slice(-action.maxStages);
      }

      return { entries, seq: id };
    }

    case "ENTERED": {
      const top = state.entries.at(-1);

      // Interrupted entries are no longer on top: ignore their late signal.
      if (top?.id !== action.id || top.status !== "entering") return state;

      // The top page now fully covers the screen: drop everything below it.
      return { ...state, entries: [{ ...top, status: "active" }] };
    }

    case "EXITED": {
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
    const navigation = { ctx, transition: resolveTransition(site, ctx).name };

    dispatch({ type: "NAVIGATE", navigation, maxStages });
  }, [pathname, maxStages, site]);

  const value = useMemo(() => ({ state, dispatch, site }), [state, site]);

  return (
    <EngineContext.Provider value={value}>{children}</EngineContext.Provider>
  );
};

// Hook
export const useTransitionEngine = () => {
  const context = useContext(EngineContext);
  if (!context) {
    throw new Error("useTransitionEngine must be used inside TransitionProvider");
  }
  return context;
};
