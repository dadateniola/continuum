// What the debug panel forces: one transition on every navigation, "mix" for
// a random one each time, or null for the site's own rules. It plugs into the
// site through `resolveTransition` (see README), so the engine never knows.

/** Picker value for "a random transition per navigation". */
export const MIX = "mix";

/** A transition name, MIX, or null (the site's rules). */
export type DebugChoice = string | null;

type Listener = () => void;

let choice: DebugChoice = null;
let lastMixed: string | null = null;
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
   * The transition to force on the navigation starting now, or null. Call it
   * first in the site's `resolveTransition`, with the site's transition
   * names. In mix mode it's random (never the same twice in a row), so it's
   * called once per navigation, which the engine does. Not for previews,
   * which would use up the pick.
   */
  pickForcedTransition: <T extends string>(names: readonly T[]): T | null => {
    if (choice !== MIX) return choice as T | null;

    const options = names.filter((name) => name !== lastMixed);
    lastMixed = options[Math.floor(Math.random() * options.length)];
    return lastMixed as T;
  },

  /** For useSyncExternalStore. */
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
