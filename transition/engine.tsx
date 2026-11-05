"use client";

import { usePathname } from "next/navigation";
import {
  useMemo,
  useReducer,
  useContext,
  createContext,
  useLayoutEffect,
} from "react";

// Types
import type { SiteConfig } from "./types";

// Type Definitions
export type StageStatus = "entering" | "active" | "exiting";

export type StageEntry = {
  /** Unique per visit, not per path: the same path can be mounted twice. */
  id: number;
  path: string;
  status: StageStatus;
  /** Path that was on top when this entry was created (null on first load). */
  from: string | null;
  /** Path that made this entry exit (null until it exits). */
  to: string | null;
};

type EngineState = {
  entries: StageEntry[];
  seq: number;
};

type EngineAction =
  | { type: "NAVIGATE"; path: string; maxStages: number }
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
  entries: [{ id: 0, path, status: "active", from: null, to: null }],
  seq: 0,
});

const engineReducer = (
  state: EngineState,
  action: EngineAction,
): EngineState => {
  switch (action.type) {
    case "NAVIGATE": {
      const top = state.entries.at(-1);
      if (top?.path === action.path) return state;

      const id = state.seq + 1;

      // Everything that isn't already leaving starts leaving, towards this path.
      let entries = state.entries.map((entry) =>
        entry.status === "exiting"
          ? entry
          : { ...entry, status: "exiting" as const, to: action.path },
      );

      entries.push({
        id,
        path: action.path,
        status: "entering",
        from: top?.path ?? null,
        to: null,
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

  // Layout effect: the new stage mounts (and its enter animation sets its
  // starting state) before the browser paints the new route.
  useLayoutEffect(() => {
    dispatch({ type: "NAVIGATE", path: pathname, maxStages });
  }, [pathname, maxStages]);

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
