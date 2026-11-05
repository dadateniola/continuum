// Every page on the site, in one list. Adding a page = a component + one line.
// Used by the server (404s, static params, titles), the stages and the navbar.

// Types
import type { RouteDefinition } from "@/transition";
import type { TransitionName } from "./transitions";

// Pages
import Home from "@/components/pages/home";
import Work from "@/components/pages/work";
import About from "@/components/pages/about";
import Contact from "@/components/pages/contact";

export { default as NotFound } from "@/components/pages/not-found";

export const routes: RouteDefinition<TransitionName>[] = [
  { path: "/", label: "Home", component: Home, nav: true },
  { path: "/work", label: "Work", component: Work, nav: true },
  { path: "/about", label: "About", component: About, nav: true, transition: "wipe" },
  { path: "/contact", label: "Contact", component: Contact, nav: true },

  // Pattern example (the page receives { params: { slug } }):
  // {
  //   path: "/work/:slug",
  //   label: "Project",
  //   component: Project,
  //   staticParams: () => PROJECTS.map((p) => ({ slug: p.slug })),
  //   title: ({ slug }) => PROJECTS.find((p) => p.slug === slug)!.title,
  // },
];
