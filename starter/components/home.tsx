"use client";

// A page is an ordinary component, listed in site.ts. Animate inside it with
// useStageGSAP: selectors stay inside this page, ScrollTriggers use its
// scroller, and everything is cleaned up when it leaves.

// Imports
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { useStageGSAP } from "@/transition";

const Home = () => {
  // The page's intro: paused before the first paint, played once the page
  // is revealed by its transition (at once on first load)
  useStageGSAP(
    ({ q }) =>
      gsap.from(q("[data-intro]"), {
        yPercent: 100,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.08,
      }),
    { intro: true },
  );

  return (
    <main className="min-h-dvh px-6 py-24 md:px-12">
      <h1 className="overflow-hidden text-6xl font-semibold tracking-tight md:text-8xl">
        <span data-intro className="block">
          Home
        </span>
      </h1>
      <p className="mt-8 max-w-md text-lg opacity-70">
        Every page lives in site.ts. Move between them and they fade.
      </p>
      <Link href="/about" className="mt-8 inline-block underline">
        About
      </Link>
    </main>
  );
};

export default Home;
