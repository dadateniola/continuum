// docs/examples/intro.tsx
"use client";

import { gsap } from "@/lib/gsap";
import { useStageGSAP } from "@/transition";

const Hero = () => {
  useStageGSAP(
    ({ q, enteredWith }) =>
      gsap
        .timeline()
        .from(q("h1 span"), { yPercent: 100, stagger: 0.08, duration: 0.9 })
        // Skip the image if a shared-element flight already landed it
        .from(q(".hero-image"), {
          opacity: enteredWith === "shared" ? 1 : 0,
          duration: 0.8,
        }, 0.2),
    { intro: true },
  );

  return (
    <header>
      <h1 className="overflow-hidden">
        <span className="inline-block">Hello</span>
      </h1>
      <div className="hero-image" />
    </header>
  );
};

export default Hero;
