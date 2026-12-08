# Page intros

**What it's for:** an animation that plays once, as the page arrives: a
title rising in, a hero image fading up.

## The smallest code

<!-- example: docs/examples/intro.tsx -->
```tsx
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
```

## What happens

With `{ intro: true }`, `useStageGSAP` treats the returned animation as the
page's intro:

1. It's built and paused at its start before the first paint, so the
   starting state (title below its mask) is what shows during the transition.
2. It plays when the page is **revealed**: at the transition's `reveal`
   point, or when `enter` ends if there isn't one. See
   [Reveal timing](../polish/reveal.md).
3. On first load there's no transition: it plays at once, unless something
   holds it (below).
4. Under reduced motion it jumps to its end.

**Holding the first intro.** On first load, something may need to finish
before the intro plays: a loader covering the screen, a hero image still
loading. `useIntroHold()` (in `@/transition/advanced`) holds the first page's
intro from mount until the returned `release()` is called, or the component
unmounts. Several holds can overlap; the intro waits for all of them. Later
navigations ignore holds.

The [loader recipe](../../recipes/loader/README.md) does this for you, and
the [Picture recipe](../../recipes/picture/README.md)'s `holdIntro` holds for
an image.

## Rules

- Return the animation; an intro callback that returns nothing has nothing
  to pause.
- An intro is built once: it doesn't take dependencies.
- Use `enteredWith` to skip what the transition already did (a shared image
  that flew into place).
- Don't hold the intro for long: a hold that's never released never plays.

## Next

[Scrolling](scrolling.md)
