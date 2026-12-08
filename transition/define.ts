// Typed helpers: they return what they're given (plus a little sugar), and let
// TypeScript carry layer and transition names from one site file to the next.

import type {
  LayerSet,
  SiteConfig,
  StageConfig,
  PageTransition,
  GroupDefinition,
} from "./types";

export const defineLayers = <const N extends string>(
  names: readonly N[],
): LayerSet<N> => ({
  names,
  layer: (name) => ({ "data-layer": name }),
});

export const defineStage = <N extends string = never>(stage: StageConfig<N>) =>
  stage;

/**
 * One transition on its own (a preset, or one shared by several sites).
 * Returns it unchanged; it only checks and types it.
 *
 * @example
 * export const fadeUp = defineTransition({
 *   enter: ({ stage }) => gsap.from(stage, { opacity: 0, y: 40, duration: 0.8 }),
 * });
 */
export const defineTransition = <N extends string = string>(
  transition: PageTransition<N>,
) => transition;

export const defineTransitions = <N extends string, const T extends string>(
  _stage: StageConfig<N>,
  transitions: Record<T, PageTransition<N>>,
) => transitions;

export const defineSite = <N extends string, T extends string>(
  site: SiteConfig<N, T>,
) => site;

/**
 * A set of routes under one path prefix (a sub-site or section). Returns the
 * group with its routes' paths prefixed, `group` stamped on each, and the
 * group's transition as their default. Spread `group.routes` into the site's
 * route list.
 */
export const defineGroup = <const T extends string = never>(
  group: GroupDefinition<T>,
): GroupDefinition<T> => ({
  ...group,
  routes: group.routes.map((route) => ({
    ...route,
    path:
      "/" +
      `${group.base}/${route.path}`.split("/").filter(Boolean).join("/"),
    group: group.id,
    transition: route.transition ?? group.transition,
  })),
});
