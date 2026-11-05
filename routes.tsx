// Route table: the only place that knows which pages exist.
// Shared by the server (catch-all page: 404 + static params) and the client (Stages).

// Imports
import Home from "@/components/pages/home";
import Work from "@/components/pages/work";
import About from "@/components/pages/about";
import Contact from "@/components/pages/contact";
import NotFound from "@/components/pages/not-found";

// Types
type RouteDefinition = {
  label: string;
  component: React.ComponentType;
};

// Constants
export const ROUTES = {
  "/": { label: "Home", component: Home },
  "/work": { label: "Work", component: Work },
  "/about": { label: "About", component: About },
  "/contact": { label: "Contact", component: Contact },
} satisfies Record<string, RouteDefinition>;

export type RoutePath = keyof typeof ROUTES;

export const ROUTE_PATHS = Object.keys(ROUTES) as RoutePath[];

// Helpers
export const isKnownPath = (path: string): path is RoutePath => path in ROUTES;

export const renderRoute = (path: string) => {
  const Component = isKnownPath(path) ? ROUTES[path].component : NotFound;
  return <Component />;
};
