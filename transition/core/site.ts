// The site config with its defaults filled in. The engine works from this
// version only, so nothing else needs to know what was optional.

// Types
import type { ComponentType } from "react";
import type { PageTransition, SiteConfig, StageConfig } from "../types";

// Imports
import { fade } from "../presets/fade";
import { DEFAULT_TRANSITION } from "./routing";
import { DefaultNotFound, defaultStage } from "./defaults";

// Type Definitions
export type ResolvedSite = SiteConfig & {
  stage: StageConfig;
  notFound: ComponentType;
  transitions: Record<string, PageTransition>;
  defaultTransition: string;
};

/** Fills in what the site left out (see SiteConfig for each default). */
export const resolveSite = (site: SiteConfig): ResolvedSite => ({
  ...site,
  stage: site.stage ?? defaultStage,
  notFound: site.notFound ?? DefaultNotFound,
  // "fade" is always there; a site's own "fade" replaces it
  transitions: {
    [DEFAULT_TRANSITION]: fade,
    ...(site.transitions as Record<string, PageTransition> | undefined),
  },
  defaultTransition: site.defaultTransition ?? DEFAULT_TRANSITION,
});
