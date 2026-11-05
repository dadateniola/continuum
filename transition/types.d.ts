import type { ComponentType } from "react";

// Stage ------------------------------------------------------------------

/** Extra stage layers: name → className. Rendered as siblings of the scroller. */
export type LayerMap = Record<string, string>;

export type StageConfig<L extends LayerMap = LayerMap> = {
  /** Classes for every stage element. Needs a solid background. */
  className?: string;
  /** Extra layers every stage gets (overlay, reveal…), animatable via `layers.<name>`. */
  layers?: L;
};

export type StageElements<L extends LayerMap = LayerMap> = {
  stage: HTMLDivElement;
  scroller: HTMLDivElement;
  content: HTMLDivElement;
  layers: { [K in keyof L]: HTMLDivElement };
};

// Transitions ------------------------------------------------------------

export type TransitionContext = {
  /** Page being left (null on first load). */
  from: string | null;
  /** Page being entered. */
  to: string;
};

/**
 * One transition = how the incoming page enters + how the outgoing page exits.
 *
 * Rules:
 * - `exit` must use `to()` (never `fromTo()`) so it continues from wherever
 *   the stage currently is (it may be interrupted mid-enter).
 * - Stages are removed once the stage above them has entered. Call `done()`
 *   from `exit` only when the exit itself hides the stage (reveal animations).
 */
export type PageTransition<L extends LayerMap = LayerMap> = {
  enter(els: StageElements<L>, ctx: TransitionContext): gsap.core.Animation;
  exit(
    els: StageElements<L>,
    ctx: TransitionContext,
    done: () => void,
  ): gsap.core.Animation;
};

// Routes -----------------------------------------------------------------

export type RouteParams = Record<string, string>;

export type RouteComponentProps = { params: RouteParams };

export type RouteDefinition<T extends string = string> = {
  /** "/work" or a pattern like "/work/:slug". */
  path: string;
  label: string;
  /** Document title. Defaults to `label`. */
  title?: string | ((params: RouteParams) => string);
  component: ComponentType<RouteComponentProps>;
  /** Required for patterns: the params that exist (others 404). */
  staticParams?: () => RouteParams[];
  /** Transition used when navigating TO this route. */
  transition?: T;
  /** Show in the navbar. */
  nav?: boolean;
};

export type RouteMatch<T extends string = string> = {
  route: RouteDefinition<T>;
  params: RouteParams;
};

// Site -------------------------------------------------------------------

export type ResolveTransitionContext<T extends string = string> =
  TransitionContext & {
    fromRoute: RouteDefinition<T> | null;
    toRoute: RouteDefinition<T> | null;
  };

export type SiteConfig<L extends LayerMap = LayerMap, T extends string = string> = {
  routes: RouteDefinition<T>[];
  notFound: ComponentType;
  stage: StageConfig<L>;
  transitions: Record<T, PageTransition<L>>;
  defaultTransition: NoInfer<T>;
  /**
   * Optional: pick a transition for a (from, to) pair. Return undefined to fall
   * back to the destination route's `transition`, then `defaultTransition`.
   */
  resolveTransition?(ctx: ResolveTransitionContext<T>): T | undefined;
  /** Most stages mounted at once (oldest dropped beyond this). Default 4. */
  maxStages?: number;
};
