# Menus and the viewport

**What it's for:** UI outside the pages (a site menu, a side sheet) that
moves every page at once, locks them while open, or runs the next navigation
itself.

## The smallest code

```tsx
const viewport = useViewport();

const open = () => {
  const { element, layers } = viewport.get();
  gsap.to(element, { x: -400 });
  gsap.to(layers.dim, { opacity: 0.5 });
};
```

The [push panel recipe](../../recipes/push-panel/README.md) is the full
version: a menu under the pages, uncovered by pushing them aside, that closes
as it navigates.

## What happens

The **viewport** is the one fixed box every stage sits in. Moving it moves
all pages at once: entering, leaving, and their portals. Everything here is
in `@/transition/advanced`.

| Hook | For |
| --- | --- |
| `useViewport()` | `get()` returns the viewport element and its layers, to animate in effects and handlers |
| `useViewportModal(isOpen, { ref, onClose })` | while open: every page inert, focus trapped in `ref`, Escape closes, focus returned after |
| `useNavigationStart(callback)` | called as each navigation starts, before any page moves: react without taking over |
| `useNavigationTakeover(isActive, transition, name?)` | while active, every navigation runs your transition instead of the site's (`name` shows in `enteredWith`; default `"takeover"`) |

A **takeover** gets the entering and leaving pages, `els.viewport`, and
whatever your component closes over (its own panel), so a menu can close and
reveal the new page in one timeline.

**Viewport layers** render inside the viewport above every stage (a dimming
overlay). Declare them in the stage config:
`viewport: { Layers, className }`.

## Rules

- Unlike normal transitions, nothing a takeover animates is reverted: leave
  the viewport and your UI at rest (`clearProps` at the end).
- A takeover isn't replaced under reduced motion: check `ctx.reducedMotion`
  and finish at once.
- The most recently activated takeover wins.
- Menu UI lives in the shell (outside the stages), so it uses
  `useViewportModal`, not `useStageModal`.

## Next

[Recipes](../recipes.md)
