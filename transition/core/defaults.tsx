// What a site gets when it leaves something out of defineSite: a plain stage
// with the layers the presets use, and a minimal 404 page.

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
      className="absolute inset-0 bg-black opacity-0 pointer-events-none"
    />
    {/* The curtain preset's panel, in the page's text colour */}
    <div
      {...layers.layer("curtain")}
      aria-hidden
      className="absolute inset-0 invisible bg-[CanvasText] pointer-events-none"
    />
  </>
);

/** The stage when the site doesn't define one: solid, in the page colour. */
export const defaultStage = defineStage({
  className: "bg-[Canvas]",
  layers,
  Layers: DefaultLayers,
});

/** The 404 page when the site doesn't define one. */
export const DefaultNotFound = () => (
  <main className="grid min-h-dvh place-content-center gap-4 p-8 text-center">
    <h1 className="text-3xl font-semibold">Page not found</h1>
    <p>
      <Link href="/" className="underline">
        Go to the home page
      </Link>
    </p>
  </main>
);
