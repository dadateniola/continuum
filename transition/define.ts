// Typed helpers: they return what they're given (plus a little sugar), and let
// TypeScript carry layer and transition names from one site file to the next.

import type {
  LayerSet,
  SiteConfig,
  StageConfig,
  PageTransition,
} from "./types";

export const defineLayers = <const N extends string>(
  names: readonly N[],
): LayerSet<N> => ({
  names,
  layer: (name) => ({ "data-layer": name }),
});

export const defineStage = <N extends string = never>(stage: StageConfig<N>) =>
  stage;

export const defineTransitions = <N extends string, const T extends string>(
  _stage: StageConfig<N>,
  transitions: Record<T, PageTransition<N>>,
) => transitions;

export const defineSite = <N extends string, T extends string>(
  site: SiteConfig<N, T>,
) => site;
