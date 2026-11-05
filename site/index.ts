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
  defaultTransition: "fade",

  // Optional per-pair rule; return undefined to use the route's `transition`.
  // resolveTransition: ({ from, to }) =>
  //   from === "/work" && to.startsWith("/work/") ? "zoom" : undefined,

  maxStages: 4,
});
