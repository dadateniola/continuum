"use client";

// What a page knows about its own stage (useStage).

// Types
import type Lenis from "lenis";
import type { StageStatus } from "./navigation";
import type { ScrollTarget } from "./stage-scroll";

// Imports
import { createContext, useContext } from "react";

// Type Definitions
export type Query = (selector: string) => HTMLElement[];

export type StageApi = {
  id: number;
  path: string;
  status: StageStatus;
  /**
   * The newest page. Usually on top, but "under" puts it beneath a page
   * that's still leaving.
   */
  isTop: boolean;
  /**
   * This page's portal slot (null until mounted): above the content, below
   * the layers, inside the stage. `<StagePortal>` renders into it.
   */
  portal: HTMLElement | null;
  /**
   * Marks a modal as open until the returned function is called: while any
   * is open, the page content is inert and doesn't scroll. Use
   * `useStageModal(isOpen)` rather than calling it directly.
   */
  registerModal: () => () => void;
  /**
   * Transition that brought this page in (null on first load). Lets an intro
   * skip what the transition already animated (a shared element landing).
   */
  enteredWith: string | null;
  /**
   * Calls back once this page is visible enough for its intro: the
   * transition's `reveal` point, the end of its enter, or (first load) once
   * no loader holds the intro. At once if that's already happened. Use
   * `useStageGSAP(…, { intro: true })` rather than calling it directly.
   */
  onReveal: (callback: () => void) => () => void;
  /**
   * Scrolls this page to a position (px) or an element in it. Uses smooth
   * scroll when the page has it; `immediate` jumps. For effects and
   * handlers, not render.
   *
   * @example
   * const { scrollTo } = useStage();
   * <button onClick={() => scrollTo(0)}>Back to top</button>
   */
  scrollTo: (target: ScrollTarget, options?: { immediate?: boolean }) => void;
  /** This page's smooth scroll (null with `smoothScroll: false`). */
  lenisRef: React.RefObject<Lenis | null>;
  /**
   * Engine use: runs `callback` once the stage's own elements exist (at
   * once if they do). A page's layout effects run before its Stage attaches
   * its refs; `useStageGSAP` waits for this.
   */
  whenMounted: (callback: () => void) => () => void;
  stageRef: React.RefObject<HTMLDivElement | null>;
  scrollerRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  /**
   * Selector scoped to this page's content only. (Transitions' `q` searches
   * the whole stage, layers included.)
   */
  q: Query;
};

// Context
export const StageContext = createContext<StageApi | null>(null);

// Hooks
export const useStage = () => {
  const context = useContext(StageContext);
  if (!context) throw new Error("useStage must be used inside a Stage");
  return context;
};

/**
 * `useStage()`, or null outside a page (the navbar, a menu, a loader). For
 * components used in both places: an image inside a page scrolls with that
 * page's scroller; outside one, with the window.
 */
export const useOptionalStage = () => useContext(StageContext);
