"use client";

import Link from "next/link";

// Imports
import { gsap } from "@/lib/gsap";
import { useStageGSAP } from "@/transition";
import { Lines } from "@/components/motion/lines";

const NotFound = () => {
  useStageGSAP(
    ({ q }) =>
      gsap.from(q("[data-line]"), {
        yPercent: 110,
        duration: 1.4,
        stagger: 0.08,
        ease: "expo.out",
      }),
    { intro: true },
  );

  return (
    <main className="gutter min-h-svh bg-paper text-ink flex flex-col justify-end pb-10 pt-32">
      <p className="label">(404)</p>
      <h1 className="display mt-6 text-[clamp(4rem,14vw,14rem)]">
        <Lines lines={["Nothing", <em key="here">here.</em>]} />
      </h1>
      <p className="mt-8 max-w-[24rem] text-[15px] leading-relaxed">
        This page was never taken, or it has been put away.{" "}
        <Link href="/" className="underline underline-offset-4">
          Back to the studio
        </Link>
        .
      </p>
    </main>
  );
};

export default NotFound;
