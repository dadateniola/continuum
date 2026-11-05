export type StageElements = {
  stage: HTMLDivElement;
  scroller: HTMLDivElement;
  content: HTMLDivElement;
};

export type TransitionInfo = {
  /** Path of this stage. */
  path: string;
  /** Path that was on top when this stage was created (null on first load). */
  from: string | null;
};

/**
 * A page animation. The engine calls `enter` when a stage mounts on top and
 * `exit` when the route changes away from it, possibly mid-enter.
 *
 * Rules:
 * - `exit` must use `to()` (never `fromTo()`) so it continues from wherever
 *   the stage currently is.
 * - Stages are removed once the stage above them has entered. Call `done()`
 *   from `exit` only when the exit itself hides the stage (reveal animations).
 */
export type PageAnimation = {
  enter: (els: StageElements, info: TransitionInfo) => gsap.core.Animation;
  exit: (
    els: StageElements,
    info: TransitionInfo,
    done: () => void,
  ) => gsap.core.Animation;
};
