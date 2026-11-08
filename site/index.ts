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

  // Picks a transition for a navigation before the destination route's
  // `transition`. Gets the same context as transitions: `from` / `to` (path,
  // matched route with its `group`, params), `direction` and `traverse`.
  // Return undefined to fall through to the route, then `defaultTransition`.
  //
  // The debug panel's override comes first. Add pair rules after it, e.g.:
  //   if (ctx.from.route?.group !== ctx.to.route?.group) return "curtain";
  resolveTransition: () => debugStore.getForcedTransition() ?? undefined,

  // Most stages mounted at once during rapid navigation (oldest dropped).
  maxStages: 4,
});
