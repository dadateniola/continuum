# The transition engine

Everything in this folder is the engine. A site never edits it: it imports
from the entry points below and configures the rest in its own site config
(`defineSite`).

| Import from | For |
| --- | --- |
| `@/transition` | what every site uses: the provider, stages, page hooks, `defineSite`, `defineTransition` |
| `@/transition/presets` | ready-made transitions: `fade`, `slide`, `lift`, `curtain`, `uncover` |
| `@/transition/advanced` | custom work: layers, groups, the viewport (menus, sheets), takeovers, modals, the intro gate, `useOptionalStage` for components used inside and outside pages |
| `@/transition/server` | route helpers for server code in `app/` (no client components attached) |

## Layout

```
index.ts          front door
advanced.ts       second door
server.ts         server-safe route helpers
hooks.ts          page hooks: useStageGSAP (and its intro mode), useIntroHold
define.ts         defineSite, defineTransition(s), defineStage, defineLayers, defineGroup
types.ts          public types
motion.ts         reduced motion and the built-in crossfade

presets/          ready-made transitions, one per file (plain GSAP: copy to change)
  utils.ts          optionalLayer, settle, tidy: what the presets share

core/             how it works inside
  provider.tsx      TransitionProvider: holds the stack, works out each navigation
  site.ts           the site config with its defaults filled in
  defaults.tsx      the default stage (overlay and curtain layers) and 404 page
  navigation.ts     what a navigation is; how the stack changes (the reducer)
  routing.ts        matching paths to routes, params, titles, transition rules
  stages.tsx        <Stages>: the viewport and every mounted page
  stage.tsx         one page: wires the pieces below, runs enter / exit
  stage-context.ts  what a page knows about its stage (useStage, useOptionalStage, scrollTo)
  stage-reveal.ts   the moment a page's intro may start
  stage-scroll.ts   smooth scroll per page, and Back/Forward positions
  stage-modals.ts   modals inside a page lock it
  mount-queue.ts    lets page hooks wait for the stage's elements
  intro-gate.ts     lets a loader hold the first page's intro
  elements.ts       finding layers and viewport layers

ui/               pieces sites render or call
  stage-portal.tsx  StagePortal, useStageModal
  presence.tsx      Presence: animate out before unmounting
  viewport.tsx      useViewport, useViewportModal, useNavigationStart, useNavigationTakeover
  focus.ts          modal focus handling (internal)
```

## Defaults

`defineSite({ routes })` is a complete site. Everything else is optional:

| Option | Default |
| --- | --- |
| `transitions` | none of your own; the `fade` preset is always there as "fade" |
| `defaultTransition` | `"fade"` |
| `stage` | a stage in the page colour, with the `overlay` and `curtain` layers the presets use |
| `notFound` | a plain "Page not found" with a link home |
| a route's `label` | made from its path (`/about-us` → "About us") |
| a transition's `exit` | none: the old page waits under the new one |
| `smoothScroll` | on (Lenis); `false` for native scrolling |

## One navigation, in order

1. The URL changes. `core/provider.tsx` works out the navigation once
   (`core/navigation.ts` → `createNavigation`): a takeover if one is active,
   else reduced motion's fallback, else the site's rules.
2. The reducer adds the new page to the stack; older pages start leaving.
3. The new `Stage` mounts. In order: the page's scroll position is restored
   (Back/Forward only), the page's own hooks run, smooth scroll starts, then
   the transition's `enter` runs. Each leaving page runs its `exit`.
4. At the transition's `reveal` point the page's intro starts.
5. When `enter` ends, the page is active: everything the enter animated is
   reverted, ScrollTrigger refreshes, smooth scroll starts, focus moves to
   its heading, and the pages below it are removed.

The tests in `tests/e2e` check each of these steps in a real browser.
