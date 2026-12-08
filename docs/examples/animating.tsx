// docs/examples/animating.tsx
"use client";

import { gsap, SplitText } from "@/lib/gsap";
import { useStageGSAP } from "@/transition";

const Cards = () => {
  useStageGSAP(({ q, st }) => {
    // Made now: uses this page's scroller on its own
    gsap.from(q(".card"), {
      y: 40,
      opacity: 0,
      stagger: 0.1,
      scrollTrigger: { trigger: q(".cards")[0], start: "top 80%" },
    });

    // Made later (in onSplit): pass the vars through st()
    SplitText.create(q(".lede"), {
      type: "lines",
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 100,
          stagger: 0.05,
          scrollTrigger: st({ trigger: self.elements[0] }),
        }),
    });
  });

  return (
    <section>
      <p className="lede">A few words about the work.</p>
      <div className="cards">
        <div className="card">One</div>
        <div className="card">Two</div>
      </div>
    </section>
  );
};

export default Cards;
