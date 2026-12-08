// What a site gets when it leaves something out of defineSite: a plain stage
// with the layers the presets use, and a minimal 404 page. Their look is in
// the engine's stylesheet (core/styles.tsx), as `continuum-*` classes.

// Imports
import Link from "next/link";
import { defineLayers, defineStage } from "../define";

// Layers the presets look for (each skips its part when one is missing)
const layers = defineLayers(["overlay", "curtain"]);

const DefaultLayers = () => (
  <>
    {/* Darkens a page as it leaves (slide, lift, uncover) */}
    <div
      {...layers.layer("overlay")}
      aria-hidden
      className="continuum-layer continuum-overlay"
    />
    {/* The curtain preset's panel, in the page's text colour */}
    <div
      {...layers.layer("curtain")}
      aria-hidden
      className="continuum-layer continuum-curtain"
    />
  </>
);

/** The stage when the site doesn't define one: solid, in the page colour. */
export const defaultStage = defineStage({
  className: "continuum-stage",
  layers,
  Layers: DefaultLayers,
});

/** The 404 page when the site doesn't define one. */
export const DefaultNotFound = () => (
  <main className="continuum-not-found">
    <h1>Page not found</h1>
    <p>
      <Link href="/">Go to the home page</Link>
    </p>
  </main>
);
