// The transition engine's public API. Site files and pages import from here.
//
//   @/transition           everything a site uses (this file)
//   @/transition/advanced  layers, the viewport, takeovers, modals, the intro
//                          gate: for custom work (also exported here for now)
//   @/transition/server    route helpers for server code (app/), with no
//                          client components attached
//
// Phase 2 of the restructure only moved files: this list is unchanged. Phase
// 3 trims it to the basics, leaving the rest to ./advanced.

// Basics
export { TransitionProvider } from "./core/provider";
export { Stages } from "./core/stages";
export {
  useStage,
  useStageGSAP,
  useStageIntro,
  useStageScroll,
  useStageLayoutEffect,
} from "./hooks";
export { StagePortal } from "./ui/stage-portal";
export { Presence } from "./ui/presence";
export { prefersReducedMotion } from "./motion";
export { defineSite, defineTransitions } from "./define";

// Advanced (see ./advanced)
export {
  defineStage,
  defineLayers,
  defineGroup,
  ScreenLayerHost,
  useTransitionEngine,
  useStageModal,
  useViewport,
  useViewportModal,
  useNavigationStart,
  useNavigationTakeover,
  useIntroHold,
} from "./advanced";

// Shared elements (moving to a recipe)
export {
  shared,
  findSharedPair,
  flyShared,
  cancelFlights,
  type SharedPair,
  type FlightOptions,
} from "./shared";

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
export type { Navigation, StageEntry, StageStatus } from "./core/navigation";
