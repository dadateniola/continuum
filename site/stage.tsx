// Stage setup shared by every page: the stage's classes and (optionally)
// extra layers that transitions can animate.

// Imports
import { defineStage } from "@/transition";

export const stage = defineStage({
  // Solid background required: a stage is removed once the stage above it
  // has fully entered, so it must cover what's underneath.
  className: "bg-stage",

  // Layers: extra elements inside every stage, next to the scroller (overlays,
  // curtains, reveals…). Name them, render them, and every transition gets
  // them as `layers.<name>`. To add some:
  //
  //   import { defineLayers } from "@/transition";
  //
  //   const layers = defineLayers(["overlay"]);
  //   const { layer } = layers;
  //
  //   const StageLayers = () => (
  //     <div
  //       {...layer("overlay")}
  //       aria-hidden
  //       className="absolute inset-0 bg-black opacity-0 pointer-events-none"
  //     />
  //   );
  //
  //   then add `layers, Layers: StageLayers` below.
  //
  // Elements a transition moves: give them their resting offset with GSAP or
  // top/inset, not Tailwind translate/scale/rotate classes. Those use the CSS
  // `translate`/`scale`/`rotate` properties, which GSAP folds into `transform`,
  // leaving inline `translate: none` behind that overrides later classes.
});
