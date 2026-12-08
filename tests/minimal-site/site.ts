// The whole site config: routes, and nothing else. Every navigation fades.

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
