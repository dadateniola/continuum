// The site as the engine sees it. Rarely edited after setup.

// Imports
import { stage } from "./stage";
import { defineSite } from "@/transition";
import { debugStore } from "@/recipes/debug-panel/debug-store";
import { transitions, TRANSITION_NAMES } from "./transitions";
import { routes, NotFound } from "./routes";

const PROJECT = "/projects/:slug";

export const site = defineSite({
  stage,
  routes,
  transitions,
  notFound: NotFound,
  defaultTransition: "lift",
  // Visitors who prefer reduced motion get the engine's crossfade instead of
  // every transition. Name one of yours here to use it instead.
  // reducedMotion: "lift",

  // Picks a transition for a navigation before the destination route's
  // `transition`. Gets the same context as transitions: `from` / `to` (path,
  // matched route with its `group`, params), `direction` and `traverse`.
  // Return undefined to fall through to the route, then `defaultTransition`.
  //
  // The debug panel's override comes first (a fixed transition, or a random
  // one in mix mode). Then: anything to or from a project page tries a
  // shared element (card ↔ hero, next case → hero), and lifts if there's no
  // pair on screen.
  //
  // The engine calls this once per navigation and keeps the answer, so the
  // pages moving in and out always agree, even with a random pick.
  resolveTransition: ({ from, to }) => {
    const forced = debugStore.pickForcedTransition(TRANSITION_NAMES);
    if (forced) return forced;

    if (from.route?.path === PROJECT || to.route?.path === PROJECT) {
      return "shared";
    }

    return undefined;
  },

  // Smooth scroll inside every page (Lenis options, or false for native).
  smoothScroll: { lerp: 0.1 },

  // Most stages mounted at once during rapid navigation (oldest dropped).
  maxStages: 4,
});
