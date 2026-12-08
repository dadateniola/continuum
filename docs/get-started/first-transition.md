# Your first transition

**What it's for:** replacing the default fade with your own animation.

## The smallest code

<!-- example: docs/examples/first-transition.ts -->
```ts
// docs/examples/first-transition.ts
import { gsap } from "@/lib/gsap";
import { defineSite, defineTransition } from "@/transition";
import { Home, About } from "./pages";

const rise = defineTransition({
  // The new page comes up from below, over the old one
  enter: ({ stage }) =>
    gsap.fromTo(
      stage,
      { yPercent: 100 },
      { yPercent: 0, duration: 1, ease: "expo.inOut" },
    ),
  // The old page drifts up a little as it's covered
  exit: ({ scroller }) =>
    gsap.to(scroller, { yPercent: -20, duration: 1, ease: "expo.inOut" }),
  // The new page's intro starts 0.6s in
  reveal: 0.6,
});

export const site = defineSite({
  routes: [
    { path: "/", component: Home },
    { path: "/about", component: About },
  ],
  transitions: { rise },
  defaultTransition: "rise",
});
```

## What happens

On every navigation:

1. The new page mounts on top of the old one, and `enter` runs on it.
2. At the same moment, `exit` runs on the old page.
3. `reveal` seconds into `enter`, the new page's own intro may start (see
   [Page intros](../inside-pages/intros.md)).
4. When `enter` ends, everything it animated is reverted (the page rests on
   its CSS, with no inline styles left), and the old page is removed.

Both functions get the stage's elements first: `stage` (the page's box),
`scroller` (what scrolls; always screen-sized), `content` (the page itself,
possibly very tall), `layers`, and `q`, a selector scoped to that stage. The
second argument says where the navigation goes: `from`, `to`, `direction`
(1 down the route list, -1 back up it) and `traverse` (Back/Forward).

`exit` is optional. Without it the old page waits, unmoved, under the new one.

## Rules

- `exit` uses `to()`, never `fromTo()`: the page may be leaving half-way
  through its own `enter`, and `to()` carries on from wherever it is.
- Select with `q()` or the elements given, never `document.querySelector` or
  a global selector string: several pages are mounted at once.
- Both must return the animation (a tween or a timeline).
- Moving what's on screen? Move the `scroller`, not the `content`: the
  content can be thousands of pixels tall.

## Next

[How it works](how-it-works.md), or straight to the
[presets](../transitions/presets.md) if you'd rather start from one.
