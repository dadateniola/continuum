// The site as the engine sees it. Rarely edited after setup.

// Imports
import { stage } from "./stage";
import { defineSite } from "@/transition";
import { transitions } from "./transitions";
import { routes, NotFound } from "./routes";

export const site = defineSite({
  stage,
  routes,
  transitions,
  notFound: NotFound,
  defaultTransition: "slide",

  // Optional: pick a transition for a (from → to) pair. Gets the matched
  // routes too (with their `group`). Return undefined to fall back to the
  // destination route's `transition`, then `defaultTransition`.
  //
  // resolveTransition: ({ fromRoute, toRoute }) =>
  //   fromRoute?.group !== toRoute?.group ? "wipe" : undefined,

  // Most stages mounted at once during rapid navigation (oldest dropped).
  maxStages: 4,
});
