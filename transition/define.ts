// Typed identity helpers: they return what they're given, but let TypeScript
// carry layer names and transition names from one site file to the next.

import type {
  LayerMap,
  SiteConfig,
  StageConfig,
  PageTransition,
} from "./types";

export const defineStage = <const L extends LayerMap>(stage: StageConfig<L>) =>
  stage;

export const defineTransitions = <L extends LayerMap, const T extends string>(
  _stage: StageConfig<L>,
  transitions: Record<T, PageTransition<L>>,
) => transitions;

export const defineSite = <L extends LayerMap, T extends string>(
  site: SiteConfig<L, T>,
) => site;
