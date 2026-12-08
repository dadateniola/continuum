"use client";

// A panel underneath the pages, uncovered by pushing every page aside (the
// viewport): the menu slides them left, contact lifts them up. The panel
// trails the pages a little (it starts half its size behind), the pages
// darken, and the panel's `[data-panel-item]`s rise in once it's mostly open.
//
// Both panels can move the viewport at once (opening contact from the menu
// closes one as the other opens): each animates its own axis, and the dim
// layer is overwritten by whichever moved it last.

// Imports
import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/transition";
import {
  useViewport,
  useViewportModal,
  useNavigationStart,
} from "@/transition/advanced";

type PushPanelOptions = {
  isOpen: boolean;
  /** "x": the pages move left (panel on the right). "y": they move up. */
  axis: "x" | "y";
  panelRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  /** How dark the pages get. */
  dim?: number;
};

const EASE = "expo.inOut";

export const usePushPanel = ({
  isOpen,
  axis,
  panelRef,
  onClose,
  dim = 0.4,
}: PushPanelOptions) => {
  const viewport = useViewport();
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const isFirstRunRef = useRef(true);
  /** Open (or opening) as far as the animations know. */
  const wasOpenRef = useRef(false);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const { element, layers } = viewport.get();
    const size = axis === "x" ? panel.offsetWidth : panel.offsetHeight;
    const speed = prefersReducedMotion() ? 0 : 1;
    const items = panel.querySelectorAll("[data-panel-item]");

    // Mount: parked half its size behind, hidden
    if (isFirstRunRef.current) {
      isFirstRunRef.current = false;
      gsap.set(panel, { [axis]: size * 0.5, autoAlpha: 0 });
      if (!isOpen) return;
    }

    // Only real changes animate (Strict Mode runs this twice on mount)
    if (isOpen === wasOpenRef.current) return;
    wasOpenRef.current = isOpen;
    timelineRef.current?.kill();

    if (isOpen) {
      timelineRef.current = gsap
        .timeline({ defaults: { duration: 1.1 * speed, ease: EASE } })
        .set(panel, { autoAlpha: 1 }, 0)
        .to(element, { [axis]: -size }, 0)
        .to(panel, { [axis]: 0 }, 0)
        .to(layers.dim ?? {}, { opacity: dim, overwrite: "auto" }, 0)
        .fromTo(
          items,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1 * speed,
            stagger: 0.05 * speed,
            ease: "expo.out",
          },
          0.45 * speed,
        );
      return;
    }

    timelineRef.current = gsap
      .timeline({ defaults: { duration: 0.9 * speed, ease: EASE } })
      .to(element, { [axis]: 0 }, 0)
      .to(panel, { [axis]: size * 0.5 }, 0)
      .to(layers.dim ?? {}, { opacity: 0, overwrite: "auto" }, 0)
      .set(panel, { autoAlpha: 0 })
      // At rest: hand the viewport back to its CSS, unless the other panel
      // still holds it
      .add(() => {
        if (
          gsap.getProperty(element, "x") === 0 &&
          gsap.getProperty(element, "y") === 0
        ) {
          gsap.set(element, { clearProps: "transform" });
        }
        if (
          layers.dim &&
          Number(gsap.getProperty(layers.dim, "opacity")) === 0
        ) {
          gsap.set(layers.dim, { clearProps: "opacity" });
        }
      });
  }, [isOpen, axis, dim, panelRef, viewport]);

  // Unmount: drop whatever is running
  useLayoutEffect(
    () => () => {
      timelineRef.current?.kill();
    },
    [],
  );

  // A navigation (a link in the panel, Back): slide the pages back while
  // their own transition plays inside them
  useNavigationStart((navigation) => {
    if (isOpen && !navigation.isTakeover) onClose();
  });

  // Pages inert, focus inside the panel, Escape closes, focus restored
  useViewportModal(isOpen, { ref: panelRef, onClose });
};
