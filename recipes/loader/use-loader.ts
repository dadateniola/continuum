"use client";

// The engine side of a first-load loader: a cover over the server-rendered
// page that plays once, then goes. You write the cover and its animation;
// this hook:
//
// - holds the first page's intro (useIntroHold) from the first paint, so the
//   page's intro doesn't play under the cover. Call `release()` in your
//   timeline at the moment the page starts to show (as the cover lifts);
// - releases it anyway when your timeline ends, if you didn't;
// - under reduced motion, skips your timeline: releases at once and fades
//   the cover out;
// - reports `isDone` once it's over: render nothing from then on.
//
// Render the cover in the server HTML (it's a client component, rendered
// normally), so it covers the very first paint.

// Imports
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/transition";
import { useIntroHold } from "@/transition/advanced";

export type LoaderContext = {
  /** The cover (the element `rootRef` is on). */
  root: HTMLDivElement;
  /** Elements matching a selector inside the cover. */
  q: (selector: string) => Element[];
  /** Lets the page's intro start. Call it as the cover starts to lift. */
  release: () => void;
};

/**
 * @example
 * const { rootRef, isDone } = useLoader(({ root, q, release }) =>
 *   gsap.timeline()
 *     .from(q("[data-word]"), { yPercent: 110, stagger: 0.06 })
 *     .add(release)
 *     .to(root, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.2 }),
 * );
 * if (isDone) return null;
 * return <div ref={rootRef} data-loader className="fixed inset-0 z-50">…</div>;
 */
export const useLoader = (
  animate: (ctx: LoaderContext) => gsap.core.Timeline,
) => {
  const [isDone, setIsDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const release = useIntroHold();

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const finish = () => {
        release();
        setIsDone(true);
      };

      if (prefersReducedMotion()) {
        release();
        gsap.to(root, { autoAlpha: 0, duration: 0.3, onComplete: finish });
        return;
      }

      animate({ root, q: gsap.utils.selector(root), release }).add(finish);
    },
    { scope: rootRef },
  );

  return { rootRef, isDone };
};
