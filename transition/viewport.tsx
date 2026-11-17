"use client";

// The viewport: the one fixed box every stage sits in. UI outside the pages
// (menus, sheets) moves all pages at once by animating it, and can take over
// navigations while it's open.

// Types
import type { PageTransition, ViewportElements } from "./types";
import type { Navigation } from "./engine";

// Imports
import { useEffect, useEffectEvent, useMemo, useRef } from "react";
import { useTransitionEngine } from "./engine";
import { useModalFocus, type ModalOptions } from "./focus";

/** The viewport and the layers the site rendered in it. */
export const getViewportElements = (
  element: HTMLDivElement | null,
): ViewportElements => {
  // Without a mounted viewport, a detached stand-in keeps animations harmless
  const root = element ?? document.createElement("div");
  const layers: ViewportElements["layers"] = {};

  root.querySelectorAll<HTMLElement>("[data-layer]").forEach((el) => {
    // Its own layers only: not the stages' (they're inside [data-stage])
    if (!el.closest("[data-stage]")) layers[el.dataset.layer!] = el;
  });

  return { element: root, layers };
};

/**
 * The viewport, for UI that moves every page at once (a menu that pushes
 * the pages down, a sheet that slides them aside). Read it in effects or
 * handlers: `get()` returns the element and its layers.
 *
 * @example
 * const viewport = useViewport();
 * const open = () => {
 *   const { element, layers } = viewport.get();
 *   gsap.to(element, { x: -400 });
 *   gsap.to(layers.dim, { opacity: 0.5 });
 * };
 */
export const useViewport = () => {
  const { viewport } = useTransitionEngine();
  return useMemo(
    () => ({ get: () => getViewportElements(viewport) }),
    [viewport],
  );
};

/**
 * Calls `callback` with every navigation as it starts, before any page
 * animates. For UI that should react without taking over, e.g. a sheet that
 * slides the pages back into place while their own transition runs.
 */
export const useNavigationStart = (
  callback: (navigation: Navigation) => void,
) => {
  const { onNavigationStart } = useTransitionEngine();
  const handler = useEffectEvent(callback);

  useEffect(
    () => onNavigationStart((nav) => handler(nav)),
    [onNavigationStart],
  );
};

/**
 * While `isActive`, every navigation runs `transition` instead of the
 * site's: the entering and leaving pages, the viewport (`els.viewport`) and
 * whatever the component closes over (its own panel) in one timeline. For a
 * menu that reveals the new page as it closes.
 *
 * Rules, unlike normal transitions:
 * - nothing is reverted when the page arrives: leave the viewport and your
 *   UI at rest (clearProps at the end);
 * - reduced motion doesn't replace it (it has to close its UI): check
 *   `ctx.reducedMotion` and finish at once;
 * - the most recently activated takeover wins.
 */
export const useNavigationTakeover = (
  isActive: boolean,
  transition: PageTransition,
  name = "takeover",
) => {
  const { registerTakeover } = useTransitionEngine();

  // The latest transition, without re-registering on every render
  const latest = useRef(transition);
  useEffect(() => {
    latest.current = transition;
  });

  useEffect(() => {
    if (!isActive) return;
    return registerTakeover({
      name,
      transition: {
        get order() {
          return latest.current.order;
        },
        enter: (els, ctx) => latest.current.enter(els, ctx),
        exit: (els, ctx, done) => latest.current.exit(els, ctx, done),
        interrupt: (els, ctx) => latest.current.interrupt?.(els, ctx),
      },
    });
  }, [isActive, name, registerTakeover]);
};

/**
 * Modal behaviour for UI outside the pages (an app-shell menu or sheet).
 * While `isOpen`: every page is inert (no clicks, no focus, no scrolling),
 * focus moves into `ref` and Tab stays inside it, and Escape calls
 * `onClose`. When it closes, focus returns to what had it before.
 */
export const useViewportModal = (
  isOpen: boolean,
  { ref, onClose }: ModalOptions = {},
) => {
  const { registerViewportModal, isViewportLocked } = useTransitionEngine();
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  // Lock the pages while open; remember what had focus
  useEffect(() => {
    if (!isOpen) return;
    if (document.activeElement instanceof HTMLElement) {
      restoreFocusRef.current = document.activeElement;
    }
    return registerViewportModal();
  }, [isOpen, registerViewportModal]);

  // Closed and the pages are no longer inert: focus back
  useEffect(() => {
    if (isOpen || isViewportLocked || !restoreFocusRef.current) return;
    if (restoreFocusRef.current.isConnected) restoreFocusRef.current.focus();
    restoreFocusRef.current = null;
  }, [isOpen, isViewportLocked]);

  useModalFocus(isOpen, { ref, onClose });
};
