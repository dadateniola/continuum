# Writing transitions

**What it's for:** everything a transition can use, and the few rules that
keep it working when navigations overlap.

## The smallest code

```ts
import { gsap } from "@/lib/gsap";
import { defineTransition } from "@/transition";

export const fadeUp = defineTransition({
  enter: ({ stage }) =>
    gsap.fromTo(stage, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8 }),
});
```

A transition is an object with up to five keys:

| Key | Required | What it does |
| --- | --- | --- |
| `enter(els, ctx)` | yes | animates the page coming in; returns the animation |
| `exit(els, ctx, done)` | no | animates the page going out |
| `reveal` | no | seconds into `enter` when the page's intro may start (default: when `enter` ends) |
| `interrupt(els, ctx)` | no | tidies up when this page is cut off mid-enter |
| `order` | no | `"over"` (default) or `"under"`, see [Over and under](order.md) |

## What happens

**`els`**, the stage's elements:

| | |
| --- | --- |
| `stage` | the page's box. Move it to move the whole page. |
| `scroller` | what scrolls; always screen-sized. Move it to move what's on screen. |
| `content` | your page component's root. Can be very tall. |
| `layers` | your stage's extra elements by name ([Layers](layers.md)) |
| `q(selector)` | elements in this stage only, layers included |
| `viewport` | the box every stage sits in ([Menus and the viewport](../polish/viewport.md)) |
| `previous` | in `enter`: the stage being left, to read (shared elements find their pairs here), never to animate |

**`ctx`**, the navigation: `from` and `to` (each `{ path, route, params }`;
`route` is null for a 404), `direction` (1 or -1, by route order), and
`traverse` (true for Back/Forward). `enter` also gets `onEnd(callback)`, for
cleaning up anything it made outside the stage (a clone, a listener). `exit`
also gets `interrupted` and `enteredWith`.

**After `enter` ends**, the engine reverts everything it animated: the page
rests on its own CSS with no inline styles left. You don't need
`clearProps`.

**`done`** in `exit` is only for `"under"` transitions that want the old page
removed before their exit animation ends.

## Rules

- `exit` uses `to()`, never `fromTo()`.
- Every `exit` that moves the stage should also put it back in place:
  `settle()` from `transition/presets/utils.ts` does that (a page that had
  fully entered is already there, so nothing moves). See
  [Interruptions](../polish/interruptions.md).
- Select with `q()` or the elements given. Selector strings inside `enter`,
  `exit` and `interrupt` tweens are scoped to the stage too.
- Animate layers with GSAP, and give them their resting state in CSS. Avoid
  Tailwind's `translate-*`, `scale-*` and `rotate-*` classes on elements a
  transition moves: GSAP folds those properties into `transform` and leaves
  `translate: none` behind.
- `defineTransition` only checks types and returns what you give it. To have
  layer names checked too, define the transitions together with
  `defineTransitions(stage, { … })` ([Layers](layers.md)).

## Next

[Choosing a transition](choosing.md)
