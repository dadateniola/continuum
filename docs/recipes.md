# Recipes

**What they're for:** features built on the engine's public API, ready to
copy. Each is one folder in `recipes/` with its code, a `README.md` (what it
does, how to wire it in) and a `PROMPT.md` (the same, as an instruction for
an AI assistant). The demo site uses them all, so the tests cover them.

## Using one

Copy the folder into your project and follow its README. Recipes import
from `@/transition`, `@/lib/gsap`, and some from `@/utils/cn` (a `clsx` +
`tailwind-merge` helper) and Tailwind classes; the README says which.

## The recipes

| Recipe | What it adds |
| --- | --- |
| [Shared elements](../recipes/shared-elements/README.md) | an image flies from one page into its place on the next, and back on Back |
| [Picture](../recipes/picture/README.md) | an image in a frame: placeholder, missing and failed states, parallax, reveal, hover, art direction, site-wide defaults |
| [Loader](../recipes/loader/README.md) | a cover on first load that plays once and lifts as the page's intro starts |
| [Scroll reveals](../recipes/scroll-reveals/README.md) | `data-reveal` in markup: lines, words, fades, staggers and rules that animate in on scroll |
| [Push panel](../recipes/push-panel/README.md) | a menu or sheet under the pages, uncovered by pushing every page aside |
| [Hover preview](../recipes/hover-preview/README.md) | an image that follows the pointer over a list |
| [Debug panel](../recipes/debug-panel/README.md) | a dev panel: what a link would do, the stage stack, forced transitions, Spam |

## Rules

- Recipes use only the public entry points, so they're also the best
  examples of the API in real use.
- Change your copy freely: recipes aren't part of the engine.

## Next

[Reference](reference.md)
