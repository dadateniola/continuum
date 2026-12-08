# Continuum docs

A page transition engine for Next.js and GSAP. Every route change is a
transition: pages stack, animate in and out, can be cut off mid-way, and
always match the URL.

Read top to bottom the first time; each step builds on the one before. Every
page has the same five parts: what it's for, the smallest code, what happens,
the rules, and where to go next.

## 1. Get started

- [Install](get-started/install.md): the three files that connect a site
- [Your first transition](get-started/first-transition.md): `defineTransition`, `enter`, `exit`, `reveal`
- [How it works](get-started/how-it-works.md): stages, the stack, routes in config

## 2. Transitions

- [Presets](transitions/presets.md): `fade`, `slide`, `lift`, `curtain`, `uncover`
- [Writing transitions](transitions/writing.md): what `enter` and `exit` get, and the rules
- [Choosing a transition](transitions/choosing.md): per route, per group, per pair
- [Over and under](transitions/order.md): covering the old page, or uncovering the new one
- [Layers](transitions/layers.md): overlays, curtains and other extra elements

## 3. Inside pages

- [Animating a page](inside-pages/animating.md): `useStageGSAP`, ScrollTrigger, SplitText
- [Page intros](inside-pages/intros.md): `{ intro: true }`, and loaders
- [Scrolling](inside-pages/scrolling.md): smooth scroll, `scrollTo`, turning Lenis off

## 4. Polish

- [Interruptions](polish/interruptions.md): clicking again before a transition ends
- [Reveal timing](polish/reveal.md): when a page's intro starts
- [Reduced motion](polish/reduced-motion.md): what changes, and what to check
- [Modals and portals](polish/modals.md): a page's own overlays
- [Menus and the viewport](polish/viewport.md): UI outside the pages that moves them

## 5. Recipes

- [Recipes](recipes.md): shared elements, Picture, loader, scroll reveals, push panel, hover preview, debug panel

## 6. Reference

- [Every export](reference.md), by entry point

## For AI assistants

[`llms.txt`](../llms.txt) at the repo root is a short map of these docs and
the rules that matter most. Each recipe also has a `PROMPT.md`.

## Keeping these docs right

The code in these pages is copied from `docs/examples/`, which TypeScript
and ESLint check with the rest of the repo. Edit the example, then run:

```bash
npm run docs:sync    # copies examples into the pages
npm run docs:check   # fails if a page and its example differ, or a link is broken
```
