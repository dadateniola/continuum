"use client";

// Imports
import { useCallback, useLayoutEffect, useRef } from "react";
import { useTransitionEngine } from "./engine";

/**
 * For a loader covering the first paint: holds the first page's intro
 * (`useStageIntro`) from mount until the returned `release()` is called, or
 * the loader unmounts. Call release when the page starts to show (the loader
 * begins to lift), so the intro plays as it's uncovered.
 *
 * @example
 * const release = useIntroHold();
 * useGSAP(() => {
 *   gsap.timeline().to(".count", { … }).add(release).to(".loader", { yPercent: -100 });
 * });
 */
export const useIntroHold = () => {
  const { holdIntro } = useTransitionEngine();
  const releaseRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const release = holdIntro();
    releaseRef.current = release;
    return release;
  }, [holdIntro]);

  return useCallback(() => releaseRef.current?.(), []);
};
