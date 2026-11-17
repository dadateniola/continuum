// Public API of the transition engine. Site files and pages import from here.
//
// Server code imports from "./routing" instead (matchRoute, listPaths,
// routeTitle, createTransitionContext, resolveTransition): it's the
// server-safe entry point. This file also re-exports client components, so
// importing it on the server would pull them in.

export { Stages } from "./stages";
export {
  useStage,
  useStageGSAP,
  useStageIntro,
  useStageScroll,
  useStageLayoutEffect,
  StagePortal,
  useStageModal,
} from "./stage";
export { useIntroHold } from "./intro";
export {
  shared,
  findSharedPair,
  flyShared,
  cancelFlights,
  type SharedPair,
  type FlightOptions,
} from "./shared";
export { Presence } from "./presence";
export {
  useViewport,
  useViewportModal,
  useNavigationStart,
  useNavigationTakeover,
} from "./viewport";
export { prefersReducedMotion } from "./motion";
export {
  ScreenLayerHost,
  TransitionProvider,
  useTransitionEngine,
} from "./engine";
export {
  defineSite,
  defineGroup,
  defineStage,
  defineLayers,
  defineTransitions,
} from "./define";

export type {
  PageInfo,
  LayerSet,
  LayerProps,
  SiteConfig,
  StageConfig,
  RouteParams,
  StageElements,
  PageTransition,
  RouteDefinition,
  TransitionOrder,
  ExitContext,
  ViewportElements,
  TransitionContext,
  RouteComponentProps,
  GroupDefinition,
  ResolveTransitionContext,
} from "./types";
export type { Navigation, StageEntry, StageStatus } from "./engine";
