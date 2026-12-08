// The transition engine's front door: everything a site needs to connect
// the engine, pick or write transitions, and animate inside its pages.
//
//   @/transition           this file
//   @/transition/presets   ready-made transitions (fade, slide, lift, curtain, uncover)
//   @/transition/advanced  layers, groups, the viewport, takeovers, modals, the
//                          intro gate: for custom work
//   @/transition/server    route helpers for server code (app/), with no
//                          client components attached

// Connect
export { TransitionProvider } from "./core/provider";
export { Stages } from "./core/stages";

// Configure
export { defineSite, defineTransition, defineTransitions } from "./define";

// Inside pages
export { useStage, useStageGSAP } from "./hooks";
export { StagePortal } from "./ui/stage-portal";
export { Presence } from "./ui/presence";
export { prefersReducedMotion } from "./motion";

export type {
  PageInfo,
  SiteConfig,
  RouteParams,
  ExitContext,
  EnterContext,
  StageElements,
  PageTransition,
  RouteDefinition,
  TransitionOrder,
  TransitionContext,
  RouteComponentProps,
  ResolveTransitionContext,
} from "./types";
export type { StageGSAPContext } from "./hooks";
export type { StageApi, Query } from "./core/stage-context";
