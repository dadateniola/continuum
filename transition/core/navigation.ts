// What a navigation is, and how the stack of pages changes with each one.
// No React: the provider feeds it actions, stages read the entries it
// produces.

// Types
import type { ResolvedSite } from "./site";
import type {
  PageTransition,
  TransitionOrder,
  TransitionContext,
} from "../types";

// Imports
import { resolveTransition } from "./routing";
import { REDUCED_MOTION, getTransition } from "../motion";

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

/** UI that owns navigations while it's open (see `useNavigationTakeover`). */
export type Takeover = { name: string; transition: PageTransition };

export type NavigationListener = (navigation: Navigation) => void;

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

export type EngineState = {
  /** Bottom → top: array order is stacking order (and DOM order). */
  entries: StageEntry[];
  seq: number;
};

export type EngineAction =
  | { type: "NAVIGATE"; navigation: Navigation; maxStages: number }
  | { type: "ENTERED"; id: number }
  | { type: "EXITED"; id: number }
  | { type: "EXIT_COMPLETE"; id: number };

// Helpers
/**
 * Who runs a navigation: UI that has taken navigations over (a menu that's
 * open), else reduced motion's fallback, else the site's rules. Reduced
 * motion doesn't replace a takeover (it has to close its UI); it gets
 * `ctx.reducedMotion` and finishes at once.
 */
export const createNavigation = (
  site: ResolvedSite,
  ctx: TransitionContext,
  takeover: Takeover | undefined,
): Navigation => {
  const name = takeover
    ? takeover.name
    : ctx.reducedMotion
      ? (site.reducedMotion ?? REDUCED_MOTION)
      : resolveTransition(site, ctx).name;
  const definition = takeover ? takeover.transition : getTransition(site, name);

  return {
    ctx,
    transition: name,
    definition,
    order: definition.order ?? "over",
    isTakeover: Boolean(takeover),
  };
};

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
export const createInitialState = (path: string): EngineState => ({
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

export const engineReducer = (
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
