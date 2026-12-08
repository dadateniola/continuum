# Site

A Next.js site where every page change is a GSAP transition, built on the
Continuum engine. It starts with two pages that fade between each other.

```bash
npm install
npm run dev
```

## Where things live

| File | What it is | Edit it? |
| --- | --- | --- |
| `site.ts` | every page, and how the site moves between them | Yes: this is the site |
| `components/` | your pages and UI | Yes |
| `shell.tsx` | renders the engine; fixed UI (navbar, menu) goes here | When adding fixed UI |
| `app/` | Next wiring: the layouts, 404 status, titles, static paths | Rarely; never for pages |
| `transition/` | the engine (`update` brings fixes) | No |
| `lib/gsap.ts` | GSAP and its plugins, registered once | Only to add plugins |
| `tests/` | browser tests (`npm run test:e2e`) | Add your own |
| `recipes/`, `utils/` | recipes you added, and the files they share | Yes; `update` keeps your edits |
| `continuum.json` | the CLI's record of what came from the library | No (commit it) |

## Common tasks

- **Add a page:** a component in `components/`, one line in `site.ts`
  (`{ path: "/work", component: Work }`). Titles, 404s and static
  generation follow.
- **Change the transition:** import presets from `@/transition/presets`
  (`fade`, `slide`, `lift`, `curtain`, `uncover`), list them in
  `transitions`, and set `defaultTransition`. `site.ts` has the lines
  commented in.
- **Animate inside a page:** `useStageGSAP(({ q }) => …)`, as in
  `components/home.tsx`. For a page's intro, pass `{ intro: true }` and
  return the animation.
- **Turn smooth scrolling off:** `smoothScroll: false` in `site.ts`.

## Rules

- Pages are routes in `site.ts`, not folders in `app/`. A page folder in
  `app/` bypasses the engine: no transition, no stage.
- The document never scrolls; each page scrolls in its own stage. Scroll
  with `useStage().scrollTo`.
- `position: fixed` inside a page isn't fixed. Fixed UI goes in
  `shell.tsx`; a page's own overlays use `StagePortal`.
- In transitions, select with `q()` or the elements given, never globally:
  several pages are mounted at once.

## Recipes and updates

The library's extras (shared elements, Picture, a loader, scroll reveals, a
push panel, a hover preview, a debug panel) are one command away:

```bash
npx create-continuum list            # what there is
npx create-continuum add picture     # copy one in, with what it needs
npx create-continuum update          # the library's fixes
```

Same commands straight from GitHub, without npm (always the latest `master`):
`npx github:dadateniola/continuum <command>`, e.g. `npx github:dadateniola/continuum create my-site`.

A recipe lands in `recipes/<name>/` and is yours to change. `update` never
overwrites a file you've edited: where the library changed it too, it stops
and lists the clash. `continuum.json` is what makes that possible: it records
what came from the library. Commit it, don't edit it.

## Docs

The guide, from your first transition to modals and menus:
https://github.com/dadateniola/continuum/tree/master/docs
