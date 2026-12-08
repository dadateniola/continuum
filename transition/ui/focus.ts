"use client";

// Modal focus handling shared by useStageModal and useViewportModal.

// Imports
import { useEffect, useEffectEvent } from "react";

export type ModalOptions = {
  /** The modal's root: focus moves into it and Tab stays inside it. */
  ref?: React.RefObject<HTMLElement | null>;
  /** Called on Escape. */
  onClose?: () => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * While `isOpen`: focus moves into `ref` (its first focusable element), Tab /
 * Shift+Tab stay inside it, and Escape calls `onClose`. (Returning focus
 * afterwards is up to the caller: it has to wait until what had focus is no
 * longer inert.)
 */
export const useModalFocus = (
  isOpen: boolean,
  { ref, onClose }: ModalOptions,
) => {
  // Latest onClose without re-running the effect on every render
  const close = useEffectEvent(() => onClose?.());

  useEffect(() => {
    const modal = ref?.current;
    if (!isOpen || !modal) return;

    const focusables = () =>
      Array.from(modal.querySelectorAll<HTMLElement>(FOCUSABLE));

    // Move focus in. The modal may still be `visibility: hidden` this frame
    // (an opening animation shows it on its first tick), and hidden elements
    // can't take focus, so retry on the next frames until it lands.
    let frame = 0;
    let tries = 0;
    const focusIn = () => {
      const target = focusables()[0] ?? modal;
      target.focus();
      if (document.activeElement !== target && tries++ < 10) {
        frame = requestAnimationFrame(focusIn);
      }
    };
    focusIn();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusables();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const inside = modal.contains(document.activeElement);

      if (event.shiftKey && (document.activeElement === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || !inside)
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, ref]);
};
