// docs/examples/first-transition.ts
import { gsap } from "@/lib/gsap";
import { defineSite, defineTransition } from "@/transition";
import { Home, About } from "./pages";

const rise = defineTransition({
  // The new page comes up from below, over the old one
  enter: ({ stage }) =>
    gsap.fromTo(
      stage,
      { yPercent: 100 },
      { yPercent: 0, duration: 1, ease: "expo.inOut" },
    ),
  // The old page drifts up a little as it's covered
  exit: ({ scroller }) =>
    gsap.to(scroller, { yPercent: -20, duration: 1, ease: "expo.inOut" }),
  // The new page's intro starts 0.6s in
  reveal: 0.6,
});

export const site = defineSite({
  routes: [
    { path: "/", component: Home },
    { path: "/about", component: About },
  ],
  transitions: { rise },
  defaultTransition: "rise",
});
