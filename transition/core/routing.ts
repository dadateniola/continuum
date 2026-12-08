// Route matching. Server-safe (no "use client"): used by the catch-all page
// for 404s, static params and metadata, and by the client to render stages.

import type {
  PageInfo,
  RouteMatch,
  RouteParams,
  SiteConfig,
  RouteDefinition,
  TransitionContext,
} from "../types";

const segments = (path: string) =>
  path.split("?")[0].split("#")[0].split("/").filter(Boolean);

export const matchRoute = <T extends string>(
  routes: RouteDefinition<T>[],
  pathname: string,
): RouteMatch<T> | null => {
  const parts = segments(pathname);

  for (const route of routes) {
    const pattern = segments(route.path);
    if (pattern.length !== parts.length) continue;

    const params: RouteParams = {};
    const matches = pattern.every((segment, i) => {
      if (segment.startsWith(":")) {
        params[segment.slice(1)] = decodeURIComponent(parts[i]);
        return true;
      }
      return segment === parts[i];
    });
    if (!matches) continue;

    // Patterns only accept the params they list; anything else is a 404.
    if (
      route.staticParams &&
      !route
        .staticParams()
        .some((p) => Object.entries(params).every(([k, v]) => p[k] === v))
    ) {
      continue;
    }

    return { route, params };
  }

  return null;
};

export const fillPath = (path: string, params: RouteParams) =>
  "/" +
  segments(path)
    .map((s) => (s.startsWith(":") ? params[s.slice(1)] : s))
    .join("/");

/** Every concrete path the site has (patterns expanded via staticParams). */
export const listPaths = (routes: RouteDefinition[]) =>
  routes.flatMap((route) =>
    route.path.includes(":")
      ? (route.staticParams?.() ?? []).map((p) => fillPath(route.path, p))
      : [route.path],
  );

/**
 * A route's label, or one made from its path when it has none: the last
 * segment, params filled in, dashes as spaces ("/about-us" → "About us",
 * "/" → "Home").
 */
export const routeLabel = ({ route, params }: RouteMatch) => {
  if (route.label) return route.label;

  const last = segments(fillPath(route.path, params)).at(-1);
  if (!last) return "Home";

  const words = last.replace(/[-_]+/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const routeTitle = (match: RouteMatch) =>
  typeof match.route.title === "function"
    ? match.route.title(match.params)
    : (match.route.title ?? routeLabel(match));

const pageInfo = (site: SiteConfig, path: string): PageInfo => {
  const match = matchRoute(site.routes, path);
  return { path, route: match?.route ?? null, params: match?.params ?? {} };
};

/** Position in the site's route list; 404s count as last. */
const pageIndex = (site: SiteConfig, page: PageInfo) =>
  page.route ? site.routes.indexOf(page.route) : site.routes.length;

/** Everything a transition needs to know about a (from → to) navigation. */
export const createTransitionContext = (
  site: SiteConfig,
  from: string,
  to: string,
  traverse = false,
): TransitionContext => {
  const fromPage = pageInfo(site, from);
  const toPage = pageInfo(site, to);

  return {
    from: fromPage,
    to: toPage,
    direction: pageIndex(site, toPage) >= pageIndex(site, fromPage) ? 1 : -1,
    traverse,
    reducedMotion:
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
};

/** The transition a site uses when it doesn't name a default. */
export const DEFAULT_TRANSITION = "fade";

/**
 * Which transition drives a navigation, by name: the site's pair rule, then
 * the destination route's, then the default.
 */
export const resolveTransition = (site: SiteConfig, ctx: TransitionContext) => {
  const name: string =
    site.resolveTransition?.(ctx) ??
    ctx.to.route?.transition ??
    site.defaultTransition ??
    DEFAULT_TRANSITION;

  return { name };
};
