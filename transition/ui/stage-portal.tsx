"use client";

// A page's own modals, sheets and floating buttons: rendered into its portal
// slot so they move with every transition, with modal behaviour on demand.

// Imports
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useStage } from "../core/stage-context";
import { useModalFocus, type ModalOptions } from "./focus";

/**
 * Renders a page's own modals, sheets and floating buttons into its portal
 * slot: above the page content (whatever z-index the content uses), below
 * the stage layers, and inside the stage, so it moves, clips and dims with
 * every transition. Position children with `absolute` (the slot fills the
 * stage, which fills the screen). UI that must stay put across pages
 * belongs in the app shell instead.
 *
 * @example
 * <StagePortal>
 *   <div role="dialog" aria-modal="true" className="absolute inset-0">…</div>
 * </StagePortal>
 */
export const StagePortal = ({ children }: { children: React.ReactNode }) => {
  const { portal } = useStage();
  return portal ? createPortal(children, portal) : null;
};

/**
 * Modal behaviour for something in `<StagePortal>`. While `isOpen`:
 * - the page's content is inert (no clicks, no focus) and doesn't scroll;
 * - focus moves into `ref` (its first focusable element) and Tab / Shift+Tab
 *   stay inside it, even past the edges of the page (navbar, etc.);
 * - Escape calls `onClose`.
 * When the last modal closes, focus returns to what had it before.
 * Several modals can be open at once. For UI outside the pages (app shell
 * menus and sheets), use `useViewportModal`.
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null);
 * useStageModal(isOpen, { ref, onClose: () => setIsOpen(false) });
 */
export const useStageModal = (
  isOpen: boolean,
  { ref, onClose }: ModalOptions = {},
) => {
  const { registerModal } = useStage();

  // Lock the page while open
  useEffect(() => {
    if (isOpen) return registerModal();
  }, [isOpen, registerModal]);

  useModalFocus(isOpen, { ref, onClose });
};
