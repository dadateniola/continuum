# Interruptions

**What it's for:** keeping things right when someone clicks again before a
transition ends, or hits Back mid-way. The engine always follows the URL;
these rules keep your transitions looking right while it does.

## The smallest code

<!-- example: docs/examples/interrupt.ts -->
```ts
// docs/examples/interrupt.ts
import { gsap } from "@/lib/gsap";
import { defineTransition } from "@/transition";

const SETTLED = { xPercent: 0, yPercent: 0, scale: 1, rotate: 0 };

export const iris = defineTransition({
  enter: ({ stage }) =>
    gsap.fromTo(
      stage,
      { clipPath: "circle(0% at 50% 50%)" },
      { clipPath: "circle(75% at 50% 50%)", duration: 1, ease: "power2.inOut" },
    ),
  // Cut off half-open: no exit knows about the clip, so open it fully
  interrupt: ({ stage }) =>
    gsap.to(stage, {
      clipPath: "circle(75% at 50% 50%)",
      duration: 0.6,
      ease: "power2.out",
    }),
  // to(), never fromTo(): carries on from wherever the page is
  exit: ({ stage }) =>
    gsap.to(stage, { ...SETTLED, opacity: 0.4, duration: 1 }),
});
```

## What happens

Say `/a → /b` is half-way through and the visitor clicks `/c`:

1. The engine picks the transition for `/b → /c` and adds `/c` on top.
2. `/b` is cut off mid-enter. Its own transition's `interrupt` runs (if it
   has one), and at the same time `/b` starts leaving through the **new**
   transition's `exit`, with `ctx.interrupted` true and `ctx.enteredWith`
   naming how it came in.
3. `/a` keeps leaving as it was.
4. When `/c` has entered, `/a` and `/b` are removed.

The new transition's `exit` doesn't know what `/b`'s `enter` did. So the
work is split:

- **`exit`** puts the stage back in place as it leaves (`settle()`), using
  `to()` so it carries on from wherever the page is. For a page that had
  fully entered this is a no-op.
- **`interrupt`** finishes or undoes what an exit can't know about: a clip,
  a mask, a visible layer. Return an animation to tidy over time (it runs
  alongside the exit), or nothing for instant fixes.
- **`onEnd(callback)`** in `enter` runs when the enter stops for any reason
  (finished, cut off, or Strict Mode in dev). Use it for things outside the
  stage: a flying clone, a listener.

The engine keeps at most `maxStages` pages (4 by default); rapid clicking
drops the oldest.

## Rules

- `exit` uses `to()`, never `fromTo()`, and includes `settle()` if it moves
  the stage.
- A transition whose `enter` clips the stage or shows a layer defines
  `interrupt`.
- If an exit animates a property an interrupt may still be animating
  (`clipPath`), give it `overwrite: "auto"`.
- Move the `scroller`, not the `content`: content can be very tall, so
  percentages of it overshoot.
- Test it: the debug panel recipe's **Spam** button clicks through pages
  faster than any visitor.

## Next

[Reveal timing](reveal.md)
