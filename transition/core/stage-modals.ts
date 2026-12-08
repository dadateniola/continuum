"use client";

// Modals inside a page (useStageModal): while any is open, the page's
// content is inert and doesn't scroll; when the last closes, focus returns
// to what had it.

// Types
import type { StageStatus } from "./navigation";

// Imports
import { useCallback, useEffect, useRef, useState } from "react";

export const useStageModals = (status: StageStatus) => {
  const [openModals, setOpenModals] = useState(0);
  /** What had focus before the first modal opened; gets it back after. */
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  /** Same count, readable at once (state updaters must stay pure). */
  const openModalsRef = useRef(0);

  /** Marks a modal open until the returned function is called. */
  const registerModal = useCallback(() => {
    if (
      openModalsRef.current === 0 &&
      document.activeElement instanceof HTMLElement
    ) {
      restoreFocusRef.current = document.activeElement;
    }
    openModalsRef.current += 1;
    setOpenModals((count) => count + 1);

    return () => {
      openModalsRef.current -= 1;
      setOpenModals((count) => count - 1);
    };
  }, []);
  const isLocked = openModals > 0;

  // Last modal closed: once the content is no longer inert (it can't take
  // focus before), return focus to what opened it. Not if the page is leaving.
  useEffect(() => {
    if (isLocked || !restoreFocusRef.current) return;
    if (status !== "exiting") restoreFocusRef.current.focus();
    restoreFocusRef.current = null;
  }, [isLocked, status]);

  return { registerModal, isLocked };
};
