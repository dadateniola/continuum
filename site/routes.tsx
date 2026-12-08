// Every page on the site, in one list. Adding a page = a component + one line.
// Used by the server (404s, static params, titles), the stages and the navbar.
// Their order here is the page order (`ctx.direction`).

// Types
import type { TransitionName } from "./transitions";

// Imports
import type { RouteDefinition } from "@/transition";
import { defineGroup } from "@/transition/advanced";

// Pages
import HomePage from "@/components/pages/home";
import ProjectsPage from "@/components/pages/projects";
import ProjectPage from "@/components/pages/project";
import PictureLabPage from "@/components/pages/picture-lab"; // TEMPORARY (phase 4)
import { PROJECTS, getProject } from "@/components/pages/data";

export { default as NotFound } from "@/components/pages/not-found";

// One site, one group. (Groups split a site into sections with their own
// default transition; see defineGroup.)
const site = defineGroup<TransitionName>({
  id: "site",
  label: "Continuum",
  base: "/",
  routes: [
    { path: "", label: "Home", title: "Photography & art direction", component: HomePage, nav: true },
    { path: "/projects", label: "Projects", title: "Projects", component: ProjectsPage, nav: true },
    {
      path: "/projects/:slug",
      label: "Project",
      component: ProjectPage,
      staticParams: () => PROJECTS.map(({ slug }) => ({ slug })),
      title: ({ slug }) => getProject(slug)?.title ?? "Project",
    },
    // TEMPORARY (phase 4): every Picture variation. Not in the navbar.
    { path: "/picture-lab", label: "Picture lab", component: PictureLabPage },
  ],
});

export const GROUPS = [site];

export const routes: RouteDefinition<TransitionName>[] = GROUPS.flatMap(
  (group) => group.routes,
);
