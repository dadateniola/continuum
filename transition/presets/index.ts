// Ready-made transitions. Import the ones you want and name them in
// defineSite (the keys are the names routes and resolveTransition use):
//
//   import { fade, slide, curtain } from "@/transition/presets";
//   defineSite({ routes, transitions: { fade, slide, curtain }, defaultTransition: "slide" });
//
// Each is one file of plain GSAP: copy one into site/transitions.ts to change
// it. They use the stage's `overlay` and `curtain` layers when they exist
// (the default stage has both) and skip that part when they don't.

export { fade } from "./fade";
export { slide } from "./slide";
export { lift } from "./lift";
export { curtain } from "./curtain";
export { uncover } from "./uncover";
