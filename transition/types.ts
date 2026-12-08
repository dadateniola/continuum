import type { ComponentType } from "react";
import type { LenisOptions } from "lenis";

// Stage ------------------------------------------------------------------

/** Props that mark an element as a stage layer: spread them onto it. */
export type LayerProps<N extends string = string> = { "data-layer": N };

export type LayerSet<N extends string = string> = {
  names: readonly N[];
  /** `<div {...layer("overlay")} />` — typo-safe, autocompleted. */
  layer(name: N): LayerProps<N>;
};

export type StageConfig<N extends string = string> = {
  /** Classes for every stage element. Needs a solid background. */
  className?: string;
  /** Layer names (from `defineLayers`). Each becomes `layers.<name>` in transitions. */
  layers?: LayerSet<N>;
  /**
   * Rendered inside every stage, next to the scroller. Free-form JSX: mark
   * layer roots with `{...layer("name")}`; they can have any children.
   * Can call `useStage()` to vary per page.
   */
  Layers?: ComponentType;
  /**
   * Screen layers: like `Layers`, but rendered for every page into the
   * `<ScreenLayerHost />`, above all stages (curtains, full-screen covers).
   * Each page brings its own, so rapid navigations stack them like pages.
   * Same `{...layer("name")}` markers; they're also `layers.<name>`.
   * Removed with their page. Needs `<ScreenLayerHost />` in the app shell.
   */
  ScreenLayers?: ComponentType;
  /**
   * The viewport: the one fixed box all stages sit in. Moving it moves every
   * page at once (entering, leaving, their portals), on top of whatever their
   * own transitions do. Menus and sheets animate it through `useViewport()`;
   * transitions get it as `els.viewport`.
   */
  viewport?: {
    /** Classes for the viewport element (it's `fixed inset-0` already). */
    className?: string;
    /**
     * Rendered inside the viewport, above every stage: the site's own UI for
     * effects on all pages at once (a dimming overlay, panels a menu clips).
     * Mark roots with `{...layer("name")}`; they're `viewport.layers.<name>`.
     */
    Layers?: ComponentType;
  };
};

/** The viewport and its layers (only those the site renders). */
export type ViewportElements = {
  element: HTMLDivElement;
  layers: Partial<Record<string, HTMLElement>>;
};

export type StageElements<N extends string = string> = {
  stage: HTMLDivElement;
  scroller: HTMLDivElement;
  content: HTMLDivElement;
  layers: Record<N, HTMLElement>;
  /**
   * The box every stage sits in, and its layers. Animate it to move all
   * pages at once; transitions that do should leave it at rest (a takeover
   * clears its own styles, see `useNavigationTakeover`).
   */
  viewport: ViewportElements;
  /**
   * Selector scoped to this stage, layers included: `q(".title")` never hits
   * other stages. (Pages' `useStage().q` searches only the page content.)
   */
  q: (selector: string) => HTMLElement[];
  /**
   * In `enter`: the stage of the page this navigation is leaving (null on
   * an exit, or if it's already gone). Read it, don't animate it: it has its
   * own exit. Shared element transitions find their pairs here
   * (recipes/shared-elements).
   */
  previous: HTMLDivElement | null;
};

// Transitions ------------------------------------------------------------

/** One end of a navigation: the path and the route it matched. */
export type PageInfo<T extends string = string> = {
  path: string;
  /** Null for a 404. */
  route: RouteDefinition<T> | null;
  params: RouteParams;
};

/**
 * Worked out once per navigation and shared by everything it moves: the
 * entering page and every page that starts leaving because of it.
 */
export type TransitionContext<T extends string = string> = {
  /** Page that was on top when the navigation started. */
  from: PageInfo<T>;
  /** Page being entered. */
  to: PageInfo<T>;
  /**
   * 1 moving down the route list (or between pages of one route), -1 moving
   * up. Order is the site's `routes` array; 404s count as last.
   */
  direction: 1 | -1;
  /** True for Back/Forward (browser history), false for links and router.push. */
  traverse: boolean;
  /**
   * The visitor prefers reduced motion. Normal transitions never see `true`
   * (the engine swaps them for the reduced-motion one); takeovers do, and
   * should finish at once.
   */
  reducedMotion: boolean;
};

export type TransitionOrder = "over" | "under";

/** What `enter` gets: the navigation, plus a hook for its own clean-up. */
export type EnterContext<T extends string = string> = TransitionContext<T> & {
  /**
   * Runs `callback` when this enter stops, for any reason: it finished, it
   * was cut off by a newer navigation, or (dev) Strict Mode undid it. For
   * things the enter made outside the stage, which the engine can't revert
   * (a flying copy of an image, a listener).
   */
  onEnd(callback: () => void): void;
};

/** What `exit` gets: the navigation, plus how this page got here. */
export type ExitContext<T extends string = string> = TransitionContext<T> & {
  /**
   * True if the page was cut off mid-enter. Its entering transition's
   * `interrupt` has just run.
   */
  interrupted: boolean;
  /** Transition the page entered with (null for the first page). */
  enteredWith: string | null;
};

/**
 * One transition = how the incoming page enters + how the outgoing page exits.
 * Write one with `defineTransition`, or import a preset from
 * `@/transition/presets`.
 *
 * Rules:
 * - `exit` must use `to()` (never `fromTo()`) so it continues from wherever
 *   the stage currently is (it may be interrupted mid-enter).
 * - Select with `q()` or the elements given, never global selectors: several
 *   stages are mounted at once.
 * - Everything `enter` animates is reverted when the page becomes active, so
 *   it ends on its CSS state with no leftover inline styles.
 * - A page below the new one is removed once the new page has entered. A
 *   page above it (`order: "under"`) is removed when its exit finishes, or
 *   earlier if `exit` calls `done()`.
 * - A page cut off mid-enter leaves through another transition's exit, which
 *   doesn't know what this enter did. `interrupt` undoes what an exit can't
 *   (clips, masks, layers); exits still `settle()` position.
 * - Inside enter / exit / interrupt, gsap selector strings are scoped to the
 *   stage.
 */
export type PageTransition<N extends string = string> = {
  /**
   * Where the new page goes. "over" (default): on top; its enter covers the
   * old page. "under": directly beneath the current page; the old page's exit
   * uncovers it (card swipe, reveal).
   */
  order?: TransitionOrder;
  enter(els: StageElements<N>, ctx: EnterContext): gsap.core.Animation;
  /**
   * Optional. Without it the old page waits, unmoved, until it's removed
   * (once the new page has entered over it). "under" transitions need one:
   * it's what uncovers the new page.
   */
  exit?(
    els: StageElements<N>,
    ctx: ExitContext,
    done: () => void,
  ): gsap.core.Animation;
  /**
   * Optional. Runs when a page this transition brought in is cut off
   * mid-enter, just before the new navigation's exit, and alongside it. Gets
   * the context the page entered with. Return an animation to tidy up over
   * time, or nothing for instant fixes.
   */
  interrupt?(
    els: StageElements<N>,
    ctx: TransitionContext,
  ): gsap.core.Animation | void;
  /**
   * Seconds into `enter` when the new page is visible enough for its own
   * intro to start (`useStageGSAP(…, { intro: true })`). Default: when
   * `enter` ends.
   */
  reveal?: number;
};

// Routes -----------------------------------------------------------------

export type RouteParams = Record<string, string>;

export type RouteComponentProps = { params: RouteParams };

export type RouteDefinition<T extends string = string> = {
  /** "/work" or a pattern like "/work/:slug". */
  path: string;
  /**
   * Human name (navbar, debug panel). Optional: defaults to one made from
   * the path ("/about-us" → "About us", "/" → "Home").
   */
  label?: string;
  /** Document title. Defaults to `label`. */
  title?: string | ((params: RouteParams) => string);
  component: ComponentType<RouteComponentProps>;
  /** Required for patterns: the params that exist (others 404). */
  staticParams?: () => RouteParams[];
  /** Transition used when navigating TO this route. */
  transition?: T;
  /** Show in the navbar. */
  nav?: boolean;
  /** Group (sub-site / section) this route belongs to. Set by `defineGroup`. */
  group?: string;
};

export type GroupDefinition<T extends string = string> = {
  /** Stamped on each route as `group`. */
  id: string;
  label: string;
  /** Path prefix for every route in the group, e.g. "/atelier". */
  base: string;
  /** Default transition for the group's routes (a route's own wins). */
  transition?: T;
  /** Paths relative to `base`: "" is the group's home, "/work", "/work/:slug"… */
  routes: RouteDefinition<T>[];
};

export type RouteMatch<T extends string = string> = {
  route: RouteDefinition<T>;
  params: RouteParams;
};

// Site -------------------------------------------------------------------

/** What `resolveTransition` gets: the same context transitions receive. */
export type ResolveTransitionContext<T extends string = string> =
  TransitionContext<T>;

/**
 * The site as the engine sees it. Only `routes` is required: everything else
 * has a default, so `defineSite({ routes })` is a working site that fades
 * between pages.
 */
export type SiteConfig<N extends string = string, T extends string = string> = {
  /** Every page, in page order (`ctx.direction` follows it). */
  routes: RouteDefinition<T>[];
  /** Rendered for unknown paths. Default: a plain "Page not found". */
  notFound?: ComponentType;
  /**
   * Classes and layers for every page's stage (`defineStage`). Default: a
   * plain stage with the `overlay` and `curtain` layers the presets use.
   */
  stage?: StageConfig<N>;
  /**
   * The transitions routes and `resolveTransition` can name. The `fade`
   * preset is always available, under the name "fade".
   */
  transitions?: Record<T, PageTransition<N>>;
  /** Used when nothing else picks one. Default: "fade". */
  defaultTransition?: NoInfer<T>;
  /**
   * Used instead of every transition when the visitor prefers reduced
   * motion. Default: the engine's built-in crossfade (0.25s, nothing moves).
   */
  reducedMotion?: NoInfer<T>;
  /**
   * Optional: pick a transition for a (from, to) pair. Return undefined to fall
   * back to the destination route's `transition`, then `defaultTransition`.
   */
  resolveTransition?(ctx: ResolveTransitionContext<T>): T | undefined;
  /** Most stages mounted at once (oldest dropped beyond this). Default 4. */
  maxStages?: number;
  /**
   * Smooth scrolling (Lenis) inside every page: its options, or false for
   * native scrolling. Default: on, with Lenis' defaults. Each page gets its
   * own instance, running only while the page is active and unlocked.
   * Reduced motion turns smoothing off (Lenis' `respectReducedMotion`).
   */
  smoothScroll?: false | Omit<LenisOptions, "wrapper" | "content" | "autoRaf">;
};
