// docs/examples/choosing.ts
import { defineSite } from "@/transition";
import { defineGroup } from "@/transition/advanced";
import { fade, slide, curtain } from "@/transition/presets";
import { Home, About, Work, Project } from "./pages";

type Name = "fade" | "slide" | "curtain";

// A section: paths under /work, sliding by default
const work = defineGroup<Name>({
  id: "work",
  label: "Work",
  base: "/work",
  transition: "slide",
  routes: [
    { path: "", component: Work },
    {
      path: "/:slug",
      component: Project,
      staticParams: () => [{ slug: "one" }, { slug: "two" }],
    },
  ],
});

export const site = defineSite({
  routes: [
    { path: "/", component: Home },
    // Arriving on /about always uses the curtain
    { path: "/about", component: About, transition: "curtain" },
    ...work.routes,
  ],
  transitions: { fade, slide, curtain },
  defaultTransition: "fade",
  // A pair: leaving a project for anything outside /work fades
  resolveTransition: ({ from, to }) => {
    if (from.route?.group === "work" && to.route?.group !== "work") {
      return "fade";
    }
    return undefined;
  },
});
