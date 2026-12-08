"use client";

// Site-wide defaults. Every Picture reads them; a Picture's own props win.
//
// To change them for a whole site, wrap the app once (components/shell/
// app-shell.tsx in the demo) and pass only what differs:
//
//   <PictureConfig value={{ parallax: true }}>…</PictureConfig>
//
// Nest another PictureConfig to change them for one part of a site (a
// gallery with its own parallax). Without any, the defaults below apply.

// Types
import type { PictureParallax, PictureStates } from "./types";

// Imports
import { createContext, useContext, useMemo } from "react";

export type PictureSettings = {
  /** What `parallax` means when a Picture doesn't set it. */
  parallax: PictureParallax;
  /** Inner parallax: % of the image's height it travels each way. */
  parallaxShift: number;
  /** Float parallax: share of the screen height it drifts each way. */
  floatSpeed: number;
  /** Hover zoom's scale, for `hover` (true). */
  hoverScale: number;
  /**
   * The longest a reveal, or the first intro (`holdIntro`), waits for an
   * image to load, in ms. After that it goes ahead without it.
   */
  loadTimeout: number;
  /** Loading, empty and error looks (each one can still be set per Picture). */
  states: Required<PictureStates>;
};

export const PICTURE_DEFAULTS: PictureSettings = {
  parallax: false,
  parallaxShift: 5,
  floatSpeed: 0.05,
  hoverScale: 1.04,
  loadTimeout: 2000,
  states: {
    fade: true,
    placeholder: true,
    indicator: true,
    emptyLabel: "No image",
    errorLabel: "Image unavailable",
  },
};

/** Settings a PictureConfig can change: any of them, states one by one. */
export type PictureConfigValue = Partial<Omit<PictureSettings, "states">> & {
  states?: PictureStates;
};

const PictureContext = createContext<PictureSettings>(PICTURE_DEFAULTS);

/** Changes Picture's defaults for everything inside it. */
export const PictureConfig = ({
  value,
  children,
}: {
  value: PictureConfigValue;
  children: React.ReactNode;
}) => {
  const parent = useContext(PictureContext);
  const merged = useMemo(
    () => ({
      ...parent,
      ...value,
      states: { ...parent.states, ...value.states },
    }),
    [parent, value],
  );

  return (
    <PictureContext.Provider value={merged}>{children}</PictureContext.Provider>
  );
};

/** The settings in effect here. */
export const usePictureConfig = () => useContext(PictureContext);
