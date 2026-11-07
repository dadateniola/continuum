// The site as the engine sees it. Rarely edited after setup.

// Imports
import { stage } from "./stage";
import { debugStore } from "./debug";
import { defineSite } from "@/transition";
import { transitions } from "./transitions";
import { routes, NotFound } from "./routes";

export const site = defineSite({
  stage,
  routes,
  transitions,
  notFound: NotFound,
  defaultTransition: "slide",

  // Picks a transition for a (from → to) pair before the destination route's
  // `transition`. Gets the matched routes too (with their `group`). Return
  // undefined to fall through to the route, then `defaultTransition`.
  //
  // The debug panel's override comes first. Add pair rules after it, e.g.:
  //   if (fromRoute?.group !== toRoute?.group) return "curtain";
  resolveTransition: () => debugStore.getForcedTransition() ?? undefined,

  // Most stages mounted at once during rapid navigation (oldest dropped).
  maxStages: 4,
});
