# Add the transition debug panel to this site

Goal: a dev-only panel showing the current page, what a hovered link would
do, the stage stack, and tools to force a transition or spam navigations.

The site uses the continuum transition engine (`@/transition`). Don't edit
`transition/`.

## Files

If the site was made with the Continuum CLI, run `npx create-continuum add debug-panel`
(or `npx github:dadateniola/continuum add debug-panel`)
in it: it copies these files and sets up what they need (shared files, npm
packages, stylesheets). Otherwise, copy from the continuum repo, unchanged:

- `recipes/debug-panel/debug-panel.tsx` → `recipes/debug-panel/debug-panel.tsx`
- `recipes/debug-panel/debug-store.ts` → `recipes/debug-panel/debug-store.ts`

## Wiring

1. Render `<DebugPanel />` once inside `<TransitionProvider>` in the app
   shell. If the site uses `defineGroup`, pass
   `groups={[{ id, label }, …]}`.
2. In `defineSite` (`site.ts` in the starter, `site/index.ts` in the demo),
   make `resolveTransition` start with:
   `const forced = debugStore.pickForcedTransition(Object.keys(transitions)); if (forced) return forced;`
   (keep any existing rules after it).
3. To show it in a production build: `NEXT_PUBLIC_DEBUG_PANEL=true`.

## Checks

- In dev, the panel is in the bottom-left corner. Hovering a link shows its
  transition and why.
- Forcing a transition applies it to the next navigation; Mix picks a
  different one each time.
- Spam jumps between pages and ends on one clean page.
- It doesn't render in a production build without the variable.
