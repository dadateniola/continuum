// Stage setup shared by every page: the stage's classes and the extra layers
// transitions can animate.

// Imports
import { cn } from "@/utils/cn";
import { GROUPS } from "./routes";
import { matchRoute } from "@/transition/routing";
import { defineLayers, defineStage, useStage } from "@/transition";

// Layers: names first, so `layer("…")` is typo-safe and autocompleted.
// Each becomes `layers.<name>` in every transition, whether it's rendered by
// Layers (inside the stage) or ScreenLayers (above every stage).
const layers = defineLayers(["overlay", "curtain"]);
const { layer } = layers;

// Viewport layers: inside the viewport, above every page. They're
// `viewport.layers.<name>` (useViewport() and transitions' els.viewport).
const viewportLayers = defineLayers(["dim"]);

/**
 * Curtain look per site: the panels that rise (bottom to top, in order) and
 * the site name shown on the last one.
 */
const CURTAINS: Record<
  string,
  { panels: string[]; text: string; font: string }
> = {
  index: {
    panels: ["#bdb9b2", "#0b0b0a"],
    text: "#edebe6",
    font: "font-sans font-medium tracking-tight",
  },
  atelier: {
    panels: ["#2c3946", "#0e0f12"],
    text: "#f4f3ef",
    font: "font-instrument italic",
  },
  reserve: {
    panels: ["#f3ece6", "#232b22"],
    text: "#efe8dc",
    font: "font-cormorant font-light",
  },
  glasshouse: {
    panels: ["#7f837d", "#1a1a18"],
    text: "#f1efea",
    font: "font-mono uppercase tracking-tight",
  },
};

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

/**
 * Rendered for every page into <ScreenLayerHost /> (above every stage and the
 * navbar). Hidden until a transition shows it; reverted to hidden once the
 * page is in. Each page's curtain uses its own site's colours and name, so
 * the curtain always announces where you're going.
 */
const ScreenLayers = () => {
  const { path } = useStage();
  const route = matchRoute(
    GROUPS.flatMap((g) => g.routes),
    path,
  )?.route;
  const group = GROUPS.find((g) => g.id === route?.group);
  const curtain = CURTAINS[group?.id ?? ""] ?? CURTAINS.index;

  return (
    <div
      {...layer("curtain")}
      aria-hidden
      className="absolute inset-0 invisible pointer-events-none"
    >
      {curtain.panels.map((color) => (
        <div
          key={color}
          data-curtain-panel
          className="absolute inset-0"
          style={{ backgroundColor: color }}
        />
      ))}

      {/* Site name, rising from behind a mask */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ color: curtain.text }}
      >
        <span className="block overflow-hidden py-[0.1em]">
          <span
            data-curtain-line
            className={cn("block text-[11vw] leading-none", curtain.font)}
          >
            {group?.label ?? "Continuum"}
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
