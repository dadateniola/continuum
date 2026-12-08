// The second door: what custom work needs beyond the basics in ./index.
// Importing from here says "this site does something custom".
//
// - Layers and groups: extra elements transitions animate (overlays,
//   curtains), and routes grouped under one prefix.
// - The viewport: UI outside the pages (menus, sheets) that moves every page
//   at once, locks them while open, or runs the next navigation itself.
// - Modals inside a page.
// - The intro gate, for a loader covering the first paint.
// - Components used inside and outside pages (useOptionalStage).
// - Engine internals for dev tools (the debug panel).

export { defineStage, defineLayers, defineGroup } from "./define";
export { ScreenLayerHost, useTransitionEngine } from "./core/provider";
export { useStageModal } from "./ui/stage-portal";
export {
  useViewport,
  useViewportModal,
  useNavigationStart,
  useNavigationTakeover,
} from "./ui/viewport";
export { useIntroHold } from "./hooks";
export { useOptionalStage } from "./core/stage-context";
export { REDUCED_MOTION } from "./motion";

export type { ResolvedSite } from "./core/site";
export type {
  LayerSet,
  LayerProps,
  StageConfig,
  ViewportElements,
  GroupDefinition,
} from "./types";
export type { Navigation, StageEntry, StageStatus } from "./core/navigation";
