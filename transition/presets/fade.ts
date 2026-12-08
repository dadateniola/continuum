// Fade: the new page fades in over the old one. Nothing moves. The default
// transition, always available as "fade".

// Imports
import { gsap } from "@/lib/gsap";
import { tidy } from "./utils";
import { defineTransition } from "../define";

export const fade = defineTransition({
  enter: ({ stage }) =>
    gsap.fromTo(
      stage,
      { opacity: 0 },
      { opacity: 1, duration: 0.6, ease: "power2.inOut" },
    ),
  // The page's intro starts halfway through the fade
  reveal: 0.3,
  // Cut off half faded: finish fading in under whatever comes next
  interrupt: ({ stage }) => gsap.to(stage, { opacity: 1, ...tidy }),
  // No exit: the old page waits underneath until the new one is in
});
