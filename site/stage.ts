// Stage setup shared by every page: the stage's classes and its extra layers.
// Add a layer here and every transition can animate it as `layers.<name>`.

// Imports
import { defineStage } from "@/transition";

export const stage = defineStage({
  // Solid background required (a stage hides the stages under it).
  className: "bg-page-cream",

  // name → className. Rendered above the scroller, in this order.
  layers: {
    overlay: "absolute inset-0 bg-night-bordeaux opacity-0 pointer-events-none",
  },
});
