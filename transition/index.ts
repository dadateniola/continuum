// Public API of the transition engine. Site files and pages import from here.

export { Stages } from "./stages";
export { useStage, useStageGSAP } from "./stage";
export { TransitionProvider, useTransitionEngine } from "./engine";
export {
  defineSite,
  defineGroup,
  defineStage,
  defineLayers,
  defineTransitions,
} from "./define";

export type {
  LayerSet,
  LayerProps,
  SiteConfig,
  StageConfig,
  RouteParams,
  StageElements,
  PageTransition,
  RouteDefinition,
  TransitionContext,
  RouteComponentProps,
  GroupDefinition,
  ResolveTransitionContext,
} from "./types";
