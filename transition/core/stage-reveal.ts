"use client";

// A page's reveal: the one moment its intro (and any scroll reveal already
// on screen) may start. The transition decides it (its `reveal` point, or
// the end of enter); on first load the intro gate does.

// Imports
import { useCallback, useEffect, useRef } from "react";

export const useStageReveal = ({
  isFirstLoad,
  onIntroReady,
}: {
  isFirstLoad: boolean;
  onIntroReady: (callback: () => void) => () => void;
}) => {
  const revealedRef = useRef(false);
  const revealListenersRef = useRef(new Set<() => void>());

  /** Fires once; later calls do nothing. */
  const reveal = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    revealListenersRef.current.forEach((listener) => listener());
    revealListenersRef.current.clear();
  }, []);

  /** Calls back on reveal, or at once if it has happened. */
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
    if (!isFirstLoad) return;
    return onIntroReady(reveal);
  }, [isFirstLoad, onIntroReady, reveal]);

  return { reveal, onReveal };
};
