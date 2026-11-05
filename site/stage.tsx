// Stage setup shared by every page: the stage's classes and its extra layers.
// Name a layer here, render it below, and every transition can animate it
// as `layers.<name>`.

// Imports
import { defineLayers, defineStage } from "@/transition";

// Layers: names first, so `layer("…")` is typo-safe and autocompleted
const layers = defineLayers(["overlay"]);
const { layer } = layers;

/**
 * Rendered inside every stage, next to the scroller. Any JSX: mark each layer
 * root with `{...layer("name")}`; roots can have children. Can call
 * `useStage()` to vary per page.
 *
 * Elements a transition moves: give them their resting offset with GSAP or
 * top/inset, not Tailwind translate/scale/rotate classes. Those use the CSS
 * `translate`/`scale`/`rotate` properties, which GSAP folds into `transform`,
 * leaving inline `translate: none` behind that overrides later classes.
 */
const StageLayers = () => {
  return (
    <>
      <div
        {...layer("overlay")}
        aria-hidden
        className="absolute inset-0 bg-night-bordeaux opacity-0 pointer-events-none"
      />
    </>
  );
};

export const stage = defineStage({
  // Solid background required (a stage hides the stages under it).
  className: "bg-page-cream",
  layers,
  Layers: StageLayers,
});
