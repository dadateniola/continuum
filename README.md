# Continuum

A Next.js + GSAP starter where every route change is a page transition: pages
stack, animate in and out, can be interrupted mid-way, and always match the URL
(404s included).

```bash
npm install
npm run dev
```

## Where things live

| Folder | What it is | Edit it? |
| --- | --- | --- |
| `site/` | Routes, transitions, stage setup, site config | Yes: this is the site |
| `components/` | Pages, navbar, app shell | Yes |
| `transition/` | The engine | No (only to improve the engine itself) |
| `app/(pages)/` | Next wiring: 404 status, static params, titles | No |
| `lib/gsap.ts` | GSAP + plugins, registered once | Only to add plugins |

## Common tasks

- **Add a page:** create a component in `components/pages/`, add one line to
  `site/routes.tsx`. Navbar, 404 handling, title and static generation follow.
- **Add a transition:** add it to `site/transitions.ts`, then use it on a route
  (`transition: "name"`), as the default (`site/index.ts`), or in a
  `resolveTransition` rule for specific from → to pairs.
- **Group routes** (sub-sites, sections): `defineGroup` in `site/routes.tsx`
  prefixes paths, tags routes with `group`, and sets a shared transition.
- **Animate extra elements** (overlays, curtains): add layers in
  `site/stage.tsx`; transitions get them as `layers.<name>`.
- **Animate inside a page:** `useStageGSAP(({ st, q }) => …)`. Selectors are
  scoped to the page, `st()` points ScrollTriggers at the page's own scroller.

## Rules worth knowing

- The document never scrolls; each page scrolls inside its own stage.
- `position: fixed` inside a page isn't fixed (stages are transformed). Render
  fixed UI through a portal in `components/shell/app-shell.tsx`.
- In transitions, select with `q()` or the elements given, never globally:
  several stages are mounted at once.
- `exit` animations use `to()`, never `fromTo()`, so they continue from a
  half-finished enter.

## Tests

Browser tests (Playwright) cover the engine and the demo site. Once:

```bash
npx playwright install chromium
```

Then `npm run test:e2e` (production build) or `npm run test:e2e:dev`
(`next dev`). See `tests/README.md`.
