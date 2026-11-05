// Every page on the site, in one list. Adding a page = a component + one line.
// Used by the server (404s, static params, titles), the stages and the navbar.

// Types
import type { RouteDefinition } from "@/transition";
import type { TransitionName } from "./transitions";

// Pages
import Home from "@/components/pages/home";
import About from "@/components/pages/about";

export { default as NotFound } from "@/components/pages/not-found";

export const routes: RouteDefinition<TransitionName>[] = [
  { path: "/", label: "Home", component: Home, nav: true },
  { path: "/about", label: "About", component: About, nav: true },

  // Route options:
  //   title       document title (string or (params) => string); defaults to label
  //   transition  transition used when navigating TO this route
  //   nav         show in the navbar
  //
  // Patterns: the page receives { params }, and only listed params exist
  // (anything else is a 404):
  //
  //   {
  //     path: "/work/:slug",
  //     label: "Project",
  //     component: Project,
  //     staticParams: () => PROJECTS.map((p) => ({ slug: p.slug })),
  //     title: ({ slug }) => PROJECTS.find((p) => p.slug === slug)!.title,
  //   },
  //
  // Groups: routes under one prefix, with a shared default transition.
  // Each route gets `group: "shop"`, handy for navbars and transition rules.
  //
  //   const shop = defineGroup<TransitionName>({
  //     id: "shop",
  //     label: "Shop",
  //     base: "/shop",
  //     transition: "slide",
  //     routes: [
  //       { path: "", label: "Shop", component: ShopHome },       // → /shop
  //       { path: "/cart", label: "Cart", component: Cart },      // → /shop/cart
  //     ],
  //   });
  //
  //   then spread `...shop.routes` into the list above.
];
