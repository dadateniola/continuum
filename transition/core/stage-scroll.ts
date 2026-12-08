"use client";

// Each page scrolls inside its own stage. This file holds that page's
// smooth scroll (Lenis) and the positions Back/Forward return to.

// Types
import type { SiteConfig } from "../types";

// Imports
import Lenis from "lenis";
import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Where each path was scrolled when it was last left. Back/Forward restores
 * it; links always start at the top (every visit is a new stage).
 */
const scrollPositions = new Map<string, number>();

/** Remember where a page was when it started to leave. */
export const rememberScroll = (path: string, scroller: HTMLElement) => {
  scrollPositions.set(path, scroller.scrollTop);
};

/**
 * Back/Forward: put the page back where it was left, before its enter
 * animation (and Lenis, which reads the position it starts at) runs.
 */
export const useScrollRestore = ({
  path,
  traverse,
  scrollerRef,
}: {
  path: string;
  traverse: boolean;
  scrollerRef: React.RefObject<HTMLDivElement | null>;
}) => {
  useLayoutEffect(() => {
    if (!traverse) return;
    const saved = scrollPositions.get(path);
    if (saved !== undefined && scrollerRef.current) {
      scrollerRef.current.scrollTop = saved;
    }
    // Mount only: a stage's path and entering navigation never change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

/**
 * One Lenis per page, on its own scroller, driven by GSAP's ticker (so
 * ScrollTrigger and Lenis update on the same frame).
 */
export const useSmoothScroll = ({
  options,
  scrollerRef,
  contentRef,
}: {
  options: SiteConfig["smoothScroll"];
  scrollerRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}) => {
  const lenisRef = useRef<Lenis | null>(null);

  useLayoutEffect(() => {
    if (options === false) return;

    const lenis = new Lenis({
      ...options,
      wrapper: scrollerRef.current!,
      content: contentRef.current!,
      autoRaf: false,
    });
    const tick = (time: number) => lenis.raf(time * 1000);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    lenisRef.current = lenis;

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [options, scrollerRef, contentRef]);

  return lenisRef;
};

/**
 * Smooth scroll runs only on the page in use: not while it's entering or
 * leaving, and not under a modal.
 */
export const useSmoothScrollRunning = (
  lenisRef: React.RefObject<Lenis | null>,
  isRunning: boolean,
) => {
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isRunning) lenis.start();
    else lenis.stop();
  }, [lenisRef, isRunning]);
};

/** Where `scrollTo` can go: a position in pixels, or an element in the page. */
export type ScrollTarget = number | HTMLElement;

/**
 * Scrolls one page: through its Lenis when it has one (smooth, and Lenis
 * stays in step), else natively (instant under reduced motion).
 */
export const scrollStage = (
  lenis: Lenis | null,
  scroller: HTMLElement | null,
  target: ScrollTarget,
  options?: { immediate?: boolean },
) => {
  if (lenis) return lenis.scrollTo(target, options);
  if (!scroller) return;

  const top =
    typeof target === "number"
      ? target
      : target.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop;

  scroller.scrollTo({
    top,
    behavior:
      options?.immediate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
  });
};
