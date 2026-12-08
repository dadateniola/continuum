# Reference

Every export, by entry point. Each one's source has the full JSDoc; this
page says what it is and where it's explained.

## `@/transition`

What every site uses.

| Export | What it is | Docs |
| --- | --- | --- |
| `TransitionProvider` | holds the stack and works out each navigation. Props: `site` | [Install](get-started/install.md) |
| `Stages` | renders the viewport and every mounted page. Props: `className` | [Install](get-started/install.md) |
| `defineSite(config)` | the site config, typed. Only `routes` is required | [Install](get-started/install.md) |
| `defineTransition(t)` | one transition, typed | [Writing](transitions/writing.md) |
| `defineTransitions(stage, ts)` | several, with the stage's layer names checked | [Layers](transitions/layers.md) |
| `useStage()` | the page's own API: `scrollTo`, `q`, `path`, `status`, `isTop`, `enteredWith`, `lenisRef`… | [Scrolling](inside-pages/scrolling.md) |
| `useStageGSAP(cb, deps \| { dependencies } \| { intro: true })` | `useGSAP` scoped to the page; or the page's intro | [Animating](inside-pages/animating.md), [Intros](inside-pages/intros.md) |
| `StagePortal` | renders into the page's portal slot | [Modals](polish/modals.md) |
| `Presence` | keeps content mounted until its closing animation ends. Props: `show`, `animation` | [Modals](polish/modals.md) |
| `prefersReducedMotion()` | the visitor's setting (false on the server) | [Reduced motion](polish/reduced-motion.md) |

Types: `SiteConfig`, `RouteDefinition`, `RouteParams`, `RouteComponentProps`,
`PageTransition`, `TransitionOrder`, `StageElements`, `TransitionContext`,
`EnterContext`, `ExitContext`, `ResolveTransitionContext`, `PageInfo`,
`StageGSAPContext`, `StageApi`, `Query`.

### `defineSite` options

| Option | Default | |
| --- | --- | --- |
| `routes` | required | every page, in page order |
| `transitions` | none | names → transitions |
| `defaultTransition` | `"fade"` | used when nothing else picks one |
| `resolveTransition(ctx)` | none | picks per pair; `undefined` passes |
| `reducedMotion` | built-in crossfade | a transition name to use instead |
| `stage` | plain stage with `overlay` and `curtain` | `defineStage({ … })` |
| `notFound` | a plain "Page not found" | component for unknown paths |
| `smoothScroll` | on (Lenis defaults) | Lenis options, or `false` |
| `maxStages` | 4 | most pages mounted at once |

### Route options

| Option | |
| --- | --- |
| `path` | `"/work"` or a pattern, `"/work/:slug"` |
| `component` | the page; gets `{ params }` |
| `staticParams()` | required for patterns: the params that exist |
| `label` | human name; default made from the path |
| `title` | document title, a string or `(params) => string`; default `label` |
| `transition` | used when arriving here |
| `nav` | show in a navbar (for your own navbar to read) |
| `group` | set by `defineGroup` |

## `@/transition/presets`

`fade`, `slide`, `lift`, `curtain`, `uncover`. See [Presets](transitions/presets.md).

## `@/transition/advanced`

For custom work.

| Export | What it is | Docs |
| --- | --- | --- |
| `defineStage(config)` | stage classes, layers, screen layers, viewport | [Layers](transitions/layers.md) |
| `defineLayers(names)` | layer names, and `layer(name)` to mark elements | [Layers](transitions/layers.md) |
| `defineGroup(group)` | routes under one prefix with a shared transition | [Choosing](transitions/choosing.md) |
| `ScreenLayerHost` | where screen layers render; place in the shell | [Layers](transitions/layers.md) |
| `useStageModal(isOpen, { ref, onClose })` | modal behaviour for a page's portal content | [Modals](polish/modals.md) |
| `useViewport()` | the box every stage sits in | [Viewport](polish/viewport.md) |
| `useViewportModal(isOpen, { ref, onClose })` | modal behaviour for shell UI | [Viewport](polish/viewport.md) |
| `useNavigationStart(callback)` | runs as each navigation starts | [Viewport](polish/viewport.md) |
| `useNavigationTakeover(isActive, transition, name?)` | your transition for every navigation while active | [Viewport](polish/viewport.md) |
| `useIntroHold(enabled?)` | holds the first page's intro until `release()` | [Intros](inside-pages/intros.md) |
| `useOptionalStage()` | `useStage()`, or null outside a page | [Animating](inside-pages/animating.md) |
| `useTransitionEngine()` | the engine's state (the stack, the current navigation), for dev tools | the debug panel recipe |
| `REDUCED_MOTION` | the name stored when the built-in crossfade runs | [Reduced motion](polish/reduced-motion.md) |

Types: `StageConfig`, `LayerSet`, `LayerProps`, `ViewportElements`,
`GroupDefinition`, `ResolvedSite`, `Navigation`, `StageEntry`, `StageStatus`.

## `@/transition/server`

Server-safe route helpers for `app/` (no client components attached). Safe on
the client too.

| Export | What it is |
| --- | --- |
| `matchRoute(routes, path)` | the matching route and its params, or null (a 404) |
| `listPaths(routes)` | every concrete path (patterns expanded through `staticParams`) |
| `fillPath(pattern, params)` | `"/work/:slug"` + `{ slug }` → `"/work/one"` |
| `routeTitle(match)` | the document title for a match |
| `routeLabel(match)` | the label for a match (made from the path if unset) |
| `createTransitionContext(site, fromPath, toPath, traverse?)` | the context transitions receive, for a pair of paths |
| `resolveTransition(site, ctx)` | the transition name the site's rules pick for a context |
