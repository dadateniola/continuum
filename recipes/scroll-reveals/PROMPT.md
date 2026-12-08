# Add scroll reveals to this site

Goal: elements marked with `data-reveal` animate in as they're scrolled to.

The site uses the continuum transition engine (`@/transition`) and GSAP from
`@/lib/gsap` (with ScrollTrigger and SplitText registered). Don't edit
`transition/`.

## Files

If the site was made with the Continuum CLI, run `npx create-continuum add scroll-reveals`
(or `npx github:dadateniola/continuum add scroll-reveals`)
in it: it copies these files and sets up what they need (shared files, npm
packages, stylesheets). Otherwise, copy from the continuum repo, unchanged:

- `recipes/scroll-reveals/reveals.ts` → `recipes/scroll-reveals/reveals.ts`

## Wiring

1. In each page component, call `useReveals()` once (import from
   `@/recipes/scroll-reveals/reveals`).
2. Mark elements below the fold with `data-reveal="lines" | "words" |
"fade" | "stagger" | "rule"`:
   - `lines` for paragraphs and headings;
   - `stagger` on a list's parent;
   - `rule` on a 1px divider.
3. Leave above-the-fold content to the page's intro
   (`useStageGSAP(…, { intro: true })`).

## Checks

- Scrolling down, marked elements animate in once each.
- Reload halfway down a page (or come back with Back): content above the
  restored position is visible, not hidden.
- With reduced motion, everything is visible and nothing moves.
- No console errors or warnings.
