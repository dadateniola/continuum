// Debug state shared by the debug panel and the site config: a transition
// forced on every navigation, "mix" for a random one each time, or null for
// the normal rules. Lives in the site, not the engine: it plugs in through
// `resolveTransition` in index.ts.

// Types
import type { TransitionName } from "./transitions";

// Imports
import { TRANSITION_NAMES } from "./transitions";

/** Picker value for "a random transition per navigation". */
export const MIX = "mix";

export type DebugChoice = TransitionName | typeof MIX | null;

type Listener = () => void;

let choice: DebugChoice = null;
let lastMixed: TransitionName | null = null;
const listeners = new Set<Listener>();

export const debugStore = {
  /** What the picker shows (for the panel). */
  getForcedTransition: () => choice,

  setForcedTransition: (next: DebugChoice) => {
    choice = next;
    lastMixed = null;
    listeners.forEach((listener) => listener());
  },

  /**
   * The transition to force on the navigation starting now, or null. In mix
   * mode it's random (never the same twice in a row), so call it once per
   * navigation: the engine does, when it resolves the navigation. Not for
   * previews, which would use up the pick.
   */
  pickForcedTransition: (): TransitionName | null => {
    if (choice !== MIX) return choice;

    const options = TRANSITION_NAMES.filter((name) => name !== lastMixed);
    lastMixed = options[Math.floor(Math.random() * options.length)];
    return lastMixed;
  },

  /** For useSyncExternalStore. */
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
