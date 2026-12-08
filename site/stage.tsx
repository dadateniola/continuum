// Stage setup shared by every page: the stage's classes and the extra layers
// transitions can animate.

// Imports
import { routes } from "./routes";
import { useStage } from "@/transition";
import { matchRoute } from "@/transition/server";
import { defineLayers, defineStage } from "@/transition/advanced";

// Layers: names first, so `layer("…")` is typo-safe and autocompleted.
// Each becomes `layers.<name>` in every transition, whether it's rendered by
// Layers (inside the stage) or ScreenLayers (above every stage).
// `overlay` and `curtain` are the layers the presets use.
const layers = defineLayers(["overlay", "curtain", "titleCurtain"]);
const { layer } = layers;

// Viewport layers: inside the viewport, above every page. They're
// `viewport.layers.<name>` (useViewport() and transitions' els.viewport).
const viewportLayers = defineLayers(["dim"]);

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
      {/* The curtain preset's panel: hidden until it rises */}
      <div
        {...layer("curtain")}
        aria-hidden
        className="absolute inset-0 invisible bg-ink pointer-events-none"
      />
    </>
  );
};

/**
 * Rendered for every page into <ScreenLayerHost /> (above every stage and the
 * navbar). Hidden until a transition shows it; reverted to hidden once the
 * page is in. The title curtain names the page you're going to.
 */
const ScreenLayers = () => {
  const { path } = useStage();
  const route = matchRoute(routes, path)?.route;

  return (
    <div
      {...layer("titleCurtain")}
      aria-hidden
      className="absolute inset-0 invisible pointer-events-none"
    >
      {["var(--paper-deep)", "var(--ink)"].map((color) => (
        <div
          key={color}
          data-curtain-panel
          className="absolute inset-0"
          style={{ backgroundColor: color }}
        />
      ))}

      {/* Page name, rising from behind a mask */}
      <div className="absolute inset-0 flex items-center justify-center text-paper">
        <span className="block overflow-hidden pb-[0.12em]">
          <span
            data-curtain-line
            className="display block px-[1vw] text-[11vw] leading-[150%] italic"
          >
            {route?.label ?? "Continuum"}
          </span>
        </span>
      </div>
    </div>
  );
};

/** Rendered once inside the viewport, above every page. */
const ViewportLayers = () => (
  // Darkens every page at once (a sheet or menu open over them)
  <div
    {...viewportLayers.layer("dim")}
    className="absolute inset-0 bg-black opacity-0 pointer-events-none"
  />
);

export const stage = defineStage({
  // Solid background required: a stage is removed once the stage above it
  // has fully entered, so it must cover what's underneath. Each page paints
  // its own ground on top; this is only the fallback.
  className: "bg-background",
  layers,
  Layers: StageLayers,
  ScreenLayers,
  viewport: { Layers: ViewportLayers },
});
