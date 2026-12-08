// docs/examples/site.ts
import { defineSite } from "@/transition";
import { Home, About } from "./pages";

export const site = defineSite({
  routes: [
    { path: "/", component: Home },
    { path: "/about", component: About },
  ],
});
