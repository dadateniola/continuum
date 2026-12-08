# Add a push-panel menu to this site

Goal: a menu under the pages, uncovered by sliding every page left. Links
in it navigate while the pages slide back.

The site uses the continuum transition engine (`@/transition`) and GSAP from
`@/lib/gsap`. Don't edit `transition/`.

## Files

If the site was made with the Continuum CLI, run `npx create-continuum add push-panel`
(or `npx github:dadateniola/continuum add push-panel`)
in it: it copies these files and sets up what they need (shared files, npm
packages, stylesheets). Otherwise, copy from the continuum repo, unchanged:

- `recipes/push-panel/push-panel.ts` → `recipes/push-panel/push-panel.ts`

## Wiring

1. In the stage config (`defineStage`, passed to `defineSite` as `stage`;
   `site/stage.tsx` in the demo), give the stage a viewport layer named `dim`: an
   `absolute inset-0 bg-black opacity-0 pointer-events-none` div, rendered
   by `viewport: { Layers }` in `defineStage`, with
   `defineLayers(["dim"])`.
2. Create the menu as a client component, rendered once in the app shell
   inside `TransitionProvider`:
   - a `fixed inset-y-0 right-0 z-0` panel with `role="dialog"`,
     `aria-modal="true"`, `aria-label`, `inert={!isOpen}`, starting
     `invisible`;
   - `usePushPanel({ isOpen, axis: "x", panelRef, onClose })`;
   - `data-panel-item` on what should rise in;
   - links close it themselves only when they point at the current page.
3. A button in the navbar toggles `isOpen`, with `aria-expanded` and
   `aria-controls` set.

## Checks

- Opening slides the pages left and darkens them; the menu's items rise in.
- Escape, clicking the pages, or a link closes it. A link's page transition
  plays inside the pages as they slide back.
- Tab stays inside the open menu; focus returns to the button on close.
- No console errors or warnings.
