# Add a first-load loader to this site

Goal: a cover over the page on first load that animates once, then lifts
away while the page's intro plays.

The site uses the continuum transition engine (`@/transition`) and GSAP from
`@/lib/gsap`. Don't edit `transition/`.

## Files

If the site was made with the Continuum CLI, run `npx create-continuum add loader`
(or `npx github:dadateniola/continuum add loader`)
in it: it copies these files and sets up what they need (shared files, npm
packages, stylesheets). Otherwise, copy from the continuum repo, unchanged:

- `recipes/loader/use-loader.ts` → `recipes/loader/use-loader.ts`

## Wiring

1. Create `components/loader/loader.tsx`, a client component:
   `const { rootRef, isDone } = useLoader(({ root, q, release }) => timeline)`.
   - Build the cover's GSAP timeline and return it.
   - Call `release` (`.add(release)`) right before the cover lifts away.
   - End with the cover leaving (a clip-path wipe or a fade).
   - Return `null` when `isDone`; otherwise a `fixed inset-0` element with
     `ref={rootRef}`, `data-loader` and `aria-hidden`, above everything
     (high z-index). Put start states in inline styles.
2. Render `<Loader />` once inside `<TransitionProvider>` in the app shell.
3. Page intros use `useStageGSAP(…, { intro: true })`, so they wait for it.

## Checks

- On first load the cover plays, lifts, and the page's intro plays as it's
  uncovered (not before).
- Navigating to another page never shows it.
- With reduced motion it fades out quickly and nothing waits.
- No console errors or warnings.
