// The whole site: every page, and how it moves between them.
//
// Add a page: a component in components/, one line in `routes`. Never a
// folder in app/: the engine renders every page itself, and a page folder
// in app/ would bypass it (no transition, no stage).
//
// With only `routes`, every navigation fades. Next steps, each one line:
//
//   import { slide, lift, curtain, uncover } from "@/transition/presets";
//   transitions: { slide, lift },        names routes and rules can use
//   defaultTransition: "slide",          instead of the fade
//   { path: "/about", component: About, transition: "lift" },
//   smoothScroll: false,                 native scrolling instead of Lenis
//
// Docs: https://github.com/dadateniola/continuum/tree/master/docs

// Imports
import { defineSite } from "@/transition";
import Home from "./components/home";
import About from "./components/about";

export const site = defineSite({
  routes: [
    { path: "/", component: Home },
    { path: "/about", component: About },
  ],
});
