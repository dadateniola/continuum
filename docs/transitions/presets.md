# Presets

**What it's for:** good transitions without writing any. Five ready-made
ones, each a single file of plain GSAP you can copy and change.

## The smallest code

```ts
import { defineSite } from "@/transition";
import { fade, slide, lift, curtain, uncover } from "@/transition/presets";

export const site = defineSite({
  routes,
  transitions: { fade, slide, lift, curtain, uncover },
  defaultTransition: "slide",
});
```

The keys are the names routes and rules use. `fade` is the default when a
site lists no transitions at all; to name it anywhere (a route, a rule,
`defaultTransition`), list it like the others.

## What happens

| Preset | The new page | The old page | Uses |
| --- | --- | --- | --- |
| `fade` | fades in over the old one | waits underneath | — |
| `slide` | slides in from the bottom (top going back) | drifts the same way and darkens | `overlay` |
| `lift` | opens upwards from the bottom edge, content rising slower inside | drifts up and darkens | `overlay` |
| `curtain` | is shown when a panel lifts off | stays put while the panel rises over it | `curtain` |
| `uncover` | waits underneath, settling from slightly smaller | slides away to uncover it | `overlay` |

The default stage renders the `overlay` and `curtain` layers. With a stage
of your own, a preset uses those layers if they're there and skips that part
if they're not (see [Layers](layers.md)).

Each preset sets a `reveal` point, so a page's intro starts while the page is
still arriving, and an `interrupt` that finishes what its `enter` left
half-done when it's cut off.

## Rules

- To change one, copy its file from `transition/presets/` into your own
  transitions and edit it. `transition/presets/utils.ts` has the small pieces
  they share (`optionalLayer`, `settle`, `tidy`); copy those too, or import
  them.
- Don't edit the presets in place: they're part of the engine.

## Next

[Writing transitions](writing.md)
