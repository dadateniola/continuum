# Add a pointer-following hover preview to this site

Goal: in a list of items (a project index), hovering an item shows its
image following the pointer.

The site uses the continuum transition engine (`@/transition`) and GSAP from
`@/lib/gsap`. Don't edit `transition/`.

## Files

If the site was made with the Continuum CLI, run `npx create-continuum add hover-preview`
(or `npx github:dadateniola/continuum add hover-preview`)
in it: it copies these files and sets up what they need (shared files, npm
packages, stylesheets). Otherwise, copy from the continuum repo, unchanged:

- `recipes/hover-preview/hover-preview.tsx` → `recipes/hover-preview/hover-preview.tsx`

## Wiring

In the page that has the list:

1. `const { active, previewRef, listProps, itemProps } = useHoverPreview<Item>();`
2. Spread `listProps` on the `<ul>`, and `itemProps(item)` on each item's
   link.
3. Render `<HoverPreview ref={previewRef} className="w-64 -ml-32 -mt-40">`
   with `{active && <the item's image, keyed by its id />}` inside, anywhere
   in the page (it renders in the page's portal slot).

## Checks

- Entering the list, the image appears right at the pointer (it doesn't
  glide in from a corner), then trails it slightly.
- Moving off the list, it keeps following the pointer as it scales out,
  still showing its image.
- Keyboard focus on an item shows it too.
- Scrolling a row under a still pointer shows its image at the pointer.
- It leaves with the page on navigation.
- No console errors or warnings.
