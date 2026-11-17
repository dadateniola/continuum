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
  // Visitors who prefer reduced motion get the engine's crossfade instead of
  // every transition. Name one of yours here to use it instead.
  // reducedMotion: "slide",

  // Picks a transition for a navigation before the destination route's
  // `transition`. Gets the same context as transitions: `from` / `to` (path,
  // matched route with its `group`, params), `direction` and `traverse`.
  // Return undefined to fall through to the route, then `defaultTransition`.
  //
  // The debug panel's override comes first (a fixed transition, or a random
  // one in mix mode), then: moving between sites is a curtain (404s aren't a
  // site, so they fall through to the default).
  //
  // The engine calls this once per navigation and keeps the answer, so the
  // pages moving in and out always agree, even with a random pick.
  resolveTransition: ({ from, to }) => {
    const forced = debugStore.pickForcedTransition();
    if (forced) return forced;

    if (from.route && to.route && from.route.group !== to.route.group) {
      return "curtain";
    }

    return undefined;
  },

  // Most stages mounted at once during rapid navigation (oldest dropped).
  maxStages: 4,
});
