// Finding the elements transitions animate: a stage's layers (rendered by
// the site's Layers and ScreenLayers) and the viewport's.

// Types
import type { ViewportElements } from "../types";

const warnedLayers = new Set<string>();

/** Layer roots rendered by site Layers (anything marked data-layer outside the scroller). */
export const collectLayers = (
  roots: (HTMLElement | null)[],
  scroller: HTMLElement,
  names: readonly string[],
) => {
  const layers: Record<string, HTMLElement> = {};

  // The stage (minus page content) and this page's screen layers.
  for (const root of roots) {
    root?.querySelectorAll<HTMLElement>("[data-layer]").forEach((el) => {
      if (!scroller.contains(el)) layers[el.dataset.layer!] = el;
    });
  }

  if (process.env.NODE_ENV !== "production") {
    for (const name of names) {
      if (layers[name] || warnedLayers.has(name)) continue;
      warnedLayers.add(name);
      console.warn(
        `[transition] Layer "${name}" is declared in the stage config but not rendered by its Layers or ScreenLayers component (or <ScreenLayerHost /> is missing).`,
      );
    }
  }

  return layers;
};

/** The viewport and the layers the site rendered in it. */
export const getViewportElements = (
  element: HTMLDivElement | null,
): ViewportElements => {
  // Without a mounted viewport, a detached stand-in keeps animations harmless
  const root = element ?? document.createElement("div");
  const layers: ViewportElements["layers"] = {};

  root.querySelectorAll<HTMLElement>("[data-layer]").forEach((el) => {
    // Its own layers only: not the stages' (they're inside [data-stage])
    if (!el.closest("[data-stage]")) layers[el.dataset.layer!] = el;
  });

  return { element: root, layers };
};
