# Continuum

A page transition engine for Next.js and GSAP: every route change is a
transition. Pages stack, animate in and out, can be interrupted mid-way, and
always match the URL (404s included). This repo holds the engine, the demo
site that uses all of it, the recipes, the starter for new sites, and the
docs.

```bash
npm install
npm run dev     # the demo site
```

## Start a new site

From any folder (no clone needed):

```bash
npm create continuum@latest my-site   # a new site, packages installed
cd my-site
npm run dev

npx create-continuum list             # the recipes
npx create-continuum add picture      # one of them, with what it needs
npx create-continuum update           # later: the engine's and recipes' fixes
```

Same commands straight from GitHub, without npm (always the latest `master`):
`npx github:dadateniola/continuum <command>`, e.g. `npx github:dadateniola/continuum create my-site`.

The site is its own project, with its own git repo: nothing of it stays in
this repo. [`cli/README.md`](cli/README.md) explains the commands, and how
updates treat your own edits.

## Docs

[`docs/`](docs/README.md) walks through the engine in order: install, your
first transition, presets, animating inside pages, interruptions, reduced
motion, and a reference of every export. [`llms.txt`](llms.txt) is the short
version for AI assistants.

## Where things live

| Folder | What it is | Edit it? |
| --- | --- | --- |
| `site/` | Routes, transitions, stage setup, site config | Yes: this is the site |
| `components/` | Pages, navbar, app shell | Yes |
| `transition/` | The engine | No (only to improve the engine itself) |
| `app/(pages)/` | Next wiring: 404 status, static params, titles | No |
| `lib/gsap.ts` | GSAP + plugins, registered once | Only to add plugins |
| `recipes/` | Features built on the engine, copied into sites as wanted | Yes |
| `starter/` | The template new sites start from (`continuum create`) | To change every future site |
| `cli/` | The `continuum` command: create, list, add, update | To change how sites are made |
| `docs/` | The guide, with examples the docs check keeps compiling | Yes |
| `tests/` | Browser tests, and the test-only site | Yes |

## Common tasks

- **Add a page:** create a component in `components/pages/`, add one line to
  `site/routes.tsx`. Navbar, 404 handling, title and static generation follow.
- **Use a preset:** `import { fade, slide, lift, curtain, uncover } from
  "@/transition/presets"`, add it to `site/transitions.ts`. Each is one file
  of plain GSAP in `transition/presets/`: copy it to change it.
- **Add a transition:** add it to `site/transitions.ts`, then use it on a route
  (`transition: "name"`), as the default (`site/index.ts`), or in a
  `resolveTransition` rule for specific from → to pairs.
- **Group routes** (sub-sites, sections): `defineGroup` in `site/routes.tsx`
  prefixes paths, tags routes with `group`, and sets a shared transition.
- **Animate extra elements** (overlays, curtains): add layers in
  `site/stage.tsx`; transitions get them as `layers.<name>`.
- **Animate inside a page:** `useStageGSAP(({ st, q }) => …)`. Selectors are
  scoped to the page, ScrollTriggers use the page's own scroller.
- **A page's intro:** `useStageGSAP(({ q }) => gsap.from(…), { intro: true })`.
  It waits, paused, until the page is revealed by its transition.
- **Scroll a page:** `const { scrollTo } = useStage(); scrollTo(0)`.

## Recipes

Features built on the engine's public API, one folder each in `recipes/`.
Copy a folder into a site to use it; each has a README (what it does, how
to wire it in) and a PROMPT.md (the same, as an instruction for an AI). The
demo site uses them all, so the tests cover them.

| Recipe | What it adds |
| --- | --- |
| `shared-elements` | an image flies from one page into its place on the next, and back on Back |
| `picture` | an image in a frame: placeholder, missing/failed states, parallax, reveal, hover, art direction, site-wide defaults |
| `loader` | a cover on first load that plays once and lifts as the page's intro starts |
| `scroll-reveals` | `data-reveal` in markup: lines, words, fades, staggers and rules that animate in on scroll |
| `push-panel` | a menu or sheet under the pages, uncovered by pushing every page aside |
| `hover-preview` | an image that follows the pointer over a list |
| `debug-panel` | a dev panel: what a link would do, the stage stack, forced transitions, Spam |

## Rules worth knowing

- Pages are routes in `site/routes.tsx`, not folders in `app/`. The engine
  renders every page itself through `app/(pages)/[[...slug]]`: a page folder
  added to `app/` bypasses it (no transitions, no stage).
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

## Licence

MIT: use it, change it, ship it, sell it. Keep the copyright notice in
copies. See [LICENSE](LICENSE).
