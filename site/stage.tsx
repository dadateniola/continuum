// Stage setup shared by every page: the stage's classes and the extra layers
// transitions can animate.

// Imports
import { defineLayers, defineStage } from "@/transition";

// Layers: names first, so `layer("…")` is typo-safe and autocompleted.
// Each becomes `layers.<name>` in every transition.
const layers = defineLayers(["overlay"]);
const { layer } = layers;

/**
 * Rendered inside every stage, next to the scroller. Any JSX: mark each layer
 * root with `{...layer("name")}`; roots can have children (curtains, reveals,
 * logos…). Can call `useStage()` to vary per page.
 *
 * Elements a transition moves: give them their resting offset with GSAP or
 * top/inset, not Tailwind translate/scale/rotate classes. Those use the CSS
 * `translate`/`scale`/`rotate` properties, which GSAP folds into `transform`,
 * leaving inline `translate: none` behind that overrides later classes.
 */
const StageLayers = () => {
  return (
    <>
      {/* Darkens a page as it leaves, for contrast with the page coming in */}
      <div
        {...layer("overlay")}
        aria-hidden
        className="absolute inset-0 bg-black opacity-0 pointer-events-none"
      />
    </>
  );
};

export const stage = defineStage({
  // Solid background required: a stage is removed once the stage above it
  // has fully entered, so it must cover what's underneath. Each page paints
  // its own ground on top; this is only the fallback.
  className: "bg-background",
  layers,
  Layers: StageLayers,
});
