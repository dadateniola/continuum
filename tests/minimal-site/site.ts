// The whole site config: routes, and nothing else. Every navigation fades.

// Imports
import { defineSite } from "@/transition";
import Home from "./components/home";
import About from "./components/about";
import PictureLab from "./components/picture-lab";
import PictureHold from "./components/picture-hold";

export const site = defineSite({
  routes: [
    { path: "/", component: Home },
    { path: "/about", component: About },
    // Test pages for the Picture recipe (tests/e2e/picture.spec.ts)
    { path: "/picture-lab", component: PictureLab },
    { path: "/picture-hold", component: PictureHold },
  ],
});
