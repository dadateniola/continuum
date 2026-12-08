# Debug panel

A small panel in the corner for working on transitions:

- **Now:** the current page and its group.
- **Hovered link:** where it goes, which transition it would get, and why
  (forced, takeover, reduced motion, pair rule, route, default).
- **Stack:** every stage mounted, bottom to top, with its status and the
  navigation moving it.
- **Force transition:** any of the site's transitions on every navigation,
  or a random one each time (Mix).
- **Spam:** jumps to 8 random pages faster than transitions finish, to test
  interruptions.

It's shown in development, and in a production build only with
`NEXT_PUBLIC_DEBUG_PANEL=true` (the tests use that).

## Files

| File              | What it is                                                            |
| ----------------- | --------------------------------------------------------------------- |
| `debug-panel.tsx` | `<DebugPanel groups? />`                                              |
| `debug-store.ts`  | What's forced: shared by the panel and the site's `resolveTransition` |

## Setup

**Adding it:** in a site made with the Continuum CLI, run
`npx create-continuum add debug-panel`
(or `npx github:dadateniola/continuum add debug-panel`). It copies this folder and sets up
what it needs (shared files, npm packages, stylesheets). The steps below are
for wiring it in, and for adding it by hand.

1. **Render it** inside `TransitionProvider`, in the app shell:

   ```tsx
   import { DebugPanel } from "@/recipes/debug-panel/debug-panel";

   <DebugPanel groups={GROUPS} />; // groups: optional, [{ id, label }] to name route groups
   ```

2. **Let it force transitions:** in `defineSite`, ask it first in
   `resolveTransition`, passing the site's transition names:

   ```ts
   import { debugStore } from "@/recipes/debug-panel/debug-store";

   const NAMES = Object.keys(transitions) as (keyof typeof transitions)[];

   resolveTransition: (ctx) => {
     const forced = debugStore.pickForcedTransition(NAMES);
     if (forced) return forced;
     // …the site's own rules
   },
   ```

   Without this step the panel still shows everything; only the picker
   does nothing.

## How it fits the engine

It reads the engine through `useTransitionEngine` (the stack, the site, any
takeover) and the route helpers in `@/transition/server`, and plugs into
transitions only through the site's own `resolveTransition`. The engine
doesn't know it exists.

## Checks

The tests drive it: `tests/e2e/navigation.spec.ts` and `presets.spec.ts`
use Spam and the picker.
