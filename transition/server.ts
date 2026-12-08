// Server-safe helpers for app/ (the catch-all page: 404s, static params,
// titles). No client components: importing ./index on the server would pull
// them in. Safe to use on the client too.

export {
  matchRoute,
  listPaths,
  fillPath,
  routeTitle,
  routeLabel,
  createTransitionContext,
  resolveTransition,
} from "./core/routing";
