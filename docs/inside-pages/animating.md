# Animating a page

**What it's for:** GSAP inside your pages (scroll-triggered sections,
split text, hover effects) without fighting the transitions around them.

## The smallest code

```tsx
useStageGSAP(({ q }) => {
  gsap.to(q(".marquee"), { xPercent: -50, repeat: -1, ease: "none", duration: 20 });
});
```

With ScrollTrigger and SplitText:

<!-- example: docs/examples/animating.tsx -->
```tsx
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
```

## What happens

`useStageGSAP` is `useGSAP` scoped to the page:

- **Selectors** resolve inside this page's content only. `q(".card")`
  returns the elements; selector strings in tweens are scoped the same way.
  Other pages mounted during a transition are never hit.
- **ScrollTriggers** created while the callback runs use this page's
  scroller automatically (the page scrolls, not the window). Ones created
  later (in an event handler, in SplitText's `onSplit`) need their vars
  passed through `st()`, which adds the scroller.
- **Clean-up** is automatic: everything the callback creates is reverted
  when the page leaves. Return a function for anything else (a listener).
- **Dependencies:** pass an array as the second argument
  (`useStageGSAP(cb, [value])`) or `{ dependencies: [value] }`. When one
  changes, everything is reverted and the callback runs again.
- **`scroller`** is the page's scroller element, for anything that needs it
  directly. **`enteredWith`** names the transition that brought the page in
  (null on first load).

It runs before the first paint, after the stage has its elements, and before
the transition's `enter`. Starting states set here never flash.

For components used both inside and outside pages (a navbar image, say),
`useOptionalStage()` from `@/transition/advanced` returns null outside a page
instead of throwing.

## Rules

- Use `useStageGSAP` instead of `useGSAP` in anything rendered inside a page.
- Never pass `scroller: window` or select globally.
- Animate inner elements, not the page's root: the transition animates the
  stage, and the root belongs to it.
- ScrollTrigger refreshes when the page becomes active, so positions measured
  mid-transition are corrected.

## Next

[Page intros](intros.md)
