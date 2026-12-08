# Add Picture to this site

Goal: one image component for the whole site: a frame that holds the
image's space, a placeholder that fades away once the image has loaded, an
indicator for missing or failed images, and optional parallax, scroll
reveal, hover zoom and shared element flights.

The site uses the continuum transition engine (`@/transition`), GSAP from
`@/lib/gsap`, Tailwind 4 and `next/image`. Don't edit `transition/`.

## Files

If the site was made with the Continuum CLI, run `npx create-continuum add picture`
(or `npx github:dadateniola/continuum add picture`)
in it: it copies these files and sets up what they need (shared files, npm
packages, stylesheets). Otherwise, copy the whole folder from the continuum repo, unchanged:

- `recipes/picture/` → `recipes/picture/`

For shared element flights (the `shared` prop), also add
`recipes/shared-elements/` (see its PROMPT.md).

## Wiring

1. In `app/globals.css`, right after `@import "tailwindcss";`:

   ```css
   @import "../recipes/picture/picture.css";
   ```

   Then set the site's colours in its `:root`: `--picture-placeholder`,
   `--picture-pulse`, `--picture-indicator`, `--picture-fade`.

2. Optional site-wide defaults: in the client app shell (the component that
   renders `<TransitionProvider>`), wrap its children in
   `<PictureConfig value={PICTURES}>` with `const PICTURES = { … }` declared
   outside the component. For example `{ parallax: true }` turns parallax on
   for every cover image.

3. Replace image elements with Picture:

   ```tsx
   import { Picture } from "@/recipes/picture";

   <Picture
     src={src}
     alt="…"
     sizes="(min-width: 768px) 50vw, 100vw"
     ratio={4 / 5}
   />;
   ```

   - Always pass `alt` (`""` when decorative) and `sizes` (how wide it shows).
   - Size the frame with `ratio`, `fill` (inside a positioned parent), or
     className.
   - Above-the-fold heroes: `preload`, and `holdIntro` for the image the
     first page's intro is built around.
   - Decorative assets: `<Decor src={…} sizes="…" />`.
   - Motion per image: `parallax`, `reveal`, `hover`, `shared="<id>"`.

## Checks

- An image shows a pulsing tint until loaded, then the tint fades away.
- A hero with `preload` fades in too (it never pops in).
- `src=""` shows the empty indicator; a broken URL shows "Image unavailable".
- With `parallax`, the image drifts inside its frame as the page scrolls.
- No console errors or warnings (except the browser's 404 for a broken URL).
