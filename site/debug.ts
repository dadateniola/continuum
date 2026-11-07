// Debug state shared by the debug panel and the site config: a transition
// forced on every navigation (null = normal rules). Lives in the site, not
// the engine: it plugs in through `resolveTransition` in index.ts.

// Types
import type { TransitionName } from "./transitions";

type Listener = () => void;

let forcedTransition: TransitionName | null = null;
const listeners = new Set<Listener>();

export const debugStore = {
  getForcedTransition: () => forcedTransition,

  setForcedTransition: (name: TransitionName | null) => {
    forcedTransition = name;
    listeners.forEach((listener) => listener());
  },

  /** For useSyncExternalStore. */
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
