# Add shared elements to this site

Goal: an image on one page flies into its place on the next page (a card's
image into a hero), and back on Back.

The site uses the continuum transition engine (`@/transition`). Don't edit
`transition/`.

## Files

If the site was made with the Continuum CLI, run `npx create-continuum add shared-elements`
(or `npx github:dadateniola/continuum add shared-elements`)
in it: it copies these files and sets up what they need (shared files, npm
packages, stylesheets). Otherwise, copy these from the continuum repo, unchanged:

- `recipes/shared-elements/shared.ts` → `recipes/shared-elements/shared.ts`
- `recipes/shared-elements/transition.ts` → `recipes/shared-elements/transition.ts`

## Wiring

1. On both pages, spread `shared(id)` onto the frame element around the
   image (not the `<img>`), with the same id on both ends and a unique id
   within each page:

   ```tsx
   import { shared } from "@/recipes/shared-elements/shared";
   <div {...shared(`project-${slug}`)} className="overflow-hidden">
     …
   </div>;
   ```

   Make the destination image load eagerly (`preload` / `loading="eager"`).

2. In the site config (`site.ts` in the starter, `site/transitions.ts` in
   the demo), add `shared: sharedTransition()` to the transitions (import from `@/recipes/shared-elements/transition`). Pass
   `{ fallback: <another transition> }` to change what runs when no pair is
   on screen (default: the `lift` preset).

3. Pick it for the navigations between those pages: `transition: "shared"`
   on the destination route, or a `resolveTransition` rule in `defineSite`
   returning `"shared"` for those from/to pairs.

## Checks

- Click a card whose image is on screen: a copy of the image flies into the
  matching element on the new page, then disappears into it.
- Press Back: it flies back to the card, at the scroll position you left.
- Press Back mid-flight: no copy of the image is left on screen.
- No console errors or warnings.
