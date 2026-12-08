# Over and under

**What it's for:** the two shapes a transition can have. Most cover the old
page with the new one; some uncover the new page by moving the old one away.

## The smallest code

<!-- example: docs/examples/under.ts -->
```ts
// docs/examples/under.ts
import { gsap } from "@/lib/gsap";
import { defineTransition } from "@/transition";

export const peel = defineTransition({
  // The new page goes beneath the current one
  order: "under",
  // It settles from slightly smaller as it's uncovered
  enter: ({ stage }) =>
    gsap.fromTo(stage, { scale: 0.95 }, { scale: 1, duration: 1 }),
  // The old page slides away, uncovering it. Removed when this ends.
  exit: ({ stage }, { direction }) =>
    gsap.to(stage, {
      xPercent: -100 * direction,
      duration: 1,
      ease: "expo.inOut",
    }),
});
```

## What happens

**`order: "over"`** (the default): the new page goes on top. Its `enter`
covers the old page. The old page's `exit` plays underneath, and the old page
is removed once `enter` ends.

**`order: "under"`**: the new page goes directly beneath the current one. The
old page's `exit` is what uncovers it, so an `"under"` transition needs an
`exit`. The old page is removed when its exit ends, or earlier if the exit
calls `done()`. The `uncover` preset is one.

| | New page | Old page | Old page removed |
| --- | --- | --- | --- |
| over | on top, `enter` covers | `exit` underneath (optional) | when `enter` ends |
| under | beneath, `enter` settles | `exit` uncovers (required) | when `exit` ends, or at `done()` |

## Rules

- `"under"` transitions always need an `exit`.
- `direction` is the usual way to choose a side: away from the route list's
  direction of travel feels natural.

## Next

[Layers](layers.md)
