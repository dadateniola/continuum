"use client";

// The first-load intro gate. A loader covering the first paint holds it
// (`useIntroHold`); the first page's intro waits until nothing does.

// Imports
import { useCallback, useRef } from "react";

export const useIntroGate = () => {
  const introHoldsRef = useRef(0);
  const introListenersRef = useRef(new Set<() => void>());

  /** Holds the gate until the returned function is called. */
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

  /** Calls back once nothing holds the gate (at once if nothing does). */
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

  return { holdIntro, onIntroReady };
};
