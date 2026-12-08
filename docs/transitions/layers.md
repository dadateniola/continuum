# Layers

**What it's for:** animating things that aren't the page: a dark overlay, a
curtain, a panel with a logo on it.

## The smallest code

A stage config with two layers:

<!-- example: docs/examples/stage.tsx -->
```tsx
// docs/examples/stage.tsx
import { defineLayers, defineStage } from "@/transition/advanced";

const layers = defineLayers(["overlay", "wipe"]);
const { layer } = layers;

const Layers = () => (
  <>
    <div
      {...layer("overlay")}
      aria-hidden
      className="absolute inset-0 bg-black opacity-0 pointer-events-none"
    />
    <div
      {...layer("wipe")}
      aria-hidden
      className="absolute inset-0 invisible bg-neutral-900 pointer-events-none"
    />
  </>
);

export const stage = defineStage({
  className: "bg-white",
  layers,
  Layers,
});
```

Pass it to the site (`defineSite({ stage, … })`), and write transitions
against it, so layer names are checked:

<!-- example: docs/examples/layer-transition.ts -->
```ts
// docs/examples/layer-transition.ts
import { gsap } from "@/lib/gsap";
import { stage } from "./stage";
import { defineTransitions } from "@/transition";

export const transitions = defineTransitions(stage, {
  wipe: {
    // A dark panel sweeps up over the new page, then away
    enter: ({ layers }) =>
      gsap
        .timeline()
        .fromTo(
          layers.wipe,
          { autoAlpha: 1, yPercent: 100 },
          { yPercent: 0, duration: 0.6, ease: "power3.in" },
        )
        .to(layers.wipe, { yPercent: -100, duration: 0.6, ease: "power3.out" }),
    reveal: 0.7,
    // Cut off mid-wipe: the panel leaves rather than freezing on screen
    interrupt: ({ layers }) =>
      gsap.to(layers.wipe, { autoAlpha: 0, duration: 0.3 }),
    // The old page darkens under the panel
    exit: ({ layers }) =>
      gsap.to(layers.overlay, { opacity: 0.6, duration: 0.6 }),
  },
});
```

## What happens

`Layers` renders inside every stage, above the page and its portal slot.
Each element marked with `{...layer("name")}` becomes `layers.name` in every
transition. A layer root can have any children (text, a logo, an image).

The stage's `className` styles every stage. It needs a solid background:
during a transition one page covers another.

**Screen layers.** `ScreenLayers` works like `Layers`, but renders above
every stage, into `<ScreenLayerHost />` (put it in your shell after
`<Stages />`). Use them for full-screen covers that must sit above the
pages, not inside one. Each page brings its own, so quick navigations stack
them like pages. Same `layer("name")` markers.

**Viewport layers.** `viewport.Layers` renders once, inside the viewport,
above every stage: for effects on all pages at once (dimming them while a
menu is open). They're `els.viewport.layers.name`. See
[Menus and the viewport](../polish/viewport.md).

## Rules

- Without a `stage`, the engine uses its default: a stage in the page
  colour with `overlay` and `curtain` layers, which the presets use.
- Layers start hidden (`opacity-0`, `invisible`) and transitions show them.
  Everything `enter` animates is reverted when the page arrives, so layers go
  back to hidden on their own.
- A layer an `enter` leaves visible needs an `interrupt` that hides it, in
  case the page is cut off (see [Interruptions](../polish/interruptions.md)).
- `Layers` can call `useStage()` to vary per page.

## Next

[Animating a page](../inside-pages/animating.md)
