# Shared elements

An image seems to travel from the page you're leaving into its place on the
next one: a card's image grows into the project's hero, and shrinks back
into the card on Back.

It isn't one element moving. Both pages mark their image with the same id.
The transition finds the pair, hides both ends, and flies a copy between
them above everything while the new page fades in. Once the real image on
the new page has loaded, the copy fades into it.

## Files

| File            | What it is                                                                                                                  |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `shared.ts`     | `shared(id)` marks an end; `findSharedPair` and `flyShared` do the work                                                     |
| `transition.ts` | `sharedTransition()`: a ready transition that flies a pair, or falls back to another transition when there's none on screen |

Copy the folder into your site as is (here it lives at `recipes/shared-elements/`).

## Setup

**Adding it:** in a site made with the Continuum CLI, run
`npx create-continuum add shared-elements`
(or `npx github:dadateniola/continuum add shared-elements`). It copies this folder and sets up
what it needs (shared files, npm packages, stylesheets). The steps below are
for wiring it in, and for adding it by hand.

1. **Mark both ends** with the same id, unique within each page. Put it on
   the image's frame (the element the copy takes the size and corners of),
   not on the `<img>`:

   ```tsx
   import { shared } from "@/recipes/shared-elements/shared";

   // A card on the list page
   <div {...shared(`project-${slug}`)} className="aspect-4/5 overflow-hidden">
     <img src={cover} alt="" className="size-full object-cover" />
   </div>

   // The hero on the project page: same id
   <div {...shared(`project-${slug}`)} className="h-[80vh] overflow-hidden">
     <img src={cover} alt={title} className="size-full object-cover" />
   </div>
   ```

   Load the destination image eagerly (`loading="eager"`, or `preload` on
   `next/image`): the flight waits for it before handing over.

2. **Add the transition** to the site's `transitions` (`site.ts` in the
   starter, `site/transitions.ts` in the demo):

   ```ts
   import { sharedTransition } from "@/recipes/shared-elements/transition";

   export const transitions = defineTransitions(stage, {
     shared: sharedTransition(),
     // …
   });
   ```

3. **Use it** for the pages that share images: on a route
   (`transition: "shared"`), or for pairs of pages in `resolveTransition`:

   ```ts
   resolveTransition: ({ from, to }) =>
     from.route?.path === "/projects/:slug" || to.route?.path === "/projects/:slug"
       ? "shared"
       : undefined,
   ```

## Options

`sharedTransition({ fallback, flight })`:

- `fallback`: the transition used when no pair is on screen (a card
  scrolled out of view, a link from the navbar). Default: the `lift` preset.
- `flight`: `{ duration, ease, zIndex, loadTimeout }` for the copy. Defaults:
  1.2s, `expo.inOut`, z-index 50 (above the navbar), and 1.5s at most waiting
  for the destination image.

To build your own transition around a flight, use the two functions in
`transition.ts`'s `enter` as the example: `findSharedPair(els)` first, then
`flyShared(pair, ctx, options)` added to your timeline.

## How it fits the engine

- `els.previous` (the page being left, in `enter`) is where the other end is
  found.
- `ctx.onEnd` drops the flight if the enter stops early: cut off by another
  navigation, or undone by React Strict Mode in dev. Nothing is left behind.
- Back restores the old page's scroll position before `enter` runs, so the
  card is where it was when the flight back starts.
- A pair counts only when at least a quarter of each end is on screen, and
  never while the viewport is moved (a menu still open).
- The destination is marked `data-shared-arrival` while the copy lands, so a
  scroll reveal (recipes/scroll-reveals) can leave it alone.

## Checks

In the demo: open Home, scroll to a project card, click it (the image flies
into the hero), then press Back (it flies back into the card). Click a link
and press Back mid-flight: no copy stays on screen.

Tests: `tests/e2e/navigation.spec.ts` (the flights, Back twice, the fallback,
a flight cut off by Back) and the rapid-navigation tests.
