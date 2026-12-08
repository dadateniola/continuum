# Scroll reveals

Reveals declared in markup: mark an element with `data-reveal`, call one hook
in the page, and it animates in as it's scrolled to.

```tsx
import { useReveals } from "@/recipes/scroll-reveals/reveals";

const AboutPage = () => {
  useReveals();
  return (
    <main>
      <p data-reveal="lines">A paragraph that rises line by line.</p>
      <ul data-reveal="stagger">…</ul>
    </main>
  );
};
```

## Kinds

| `data-reveal` | What it does                                               |
| ------------- | ---------------------------------------------------------- |
| `lines`       | Text rises line by line from behind a mask (SplitText)     |
| `words`       | Words light up one by one as you scroll through (scrubbed) |
| `fade`        | Fades and rises a little                                   |
| `stagger`     | The same, for each direct child in turn                    |
| `rule`        | A line draws itself from the left                          |

Images have their own: Picture's `reveal` and `parallax` props
(`recipes/picture`).

## How it fits the engine

- **One call per page.** `useReveals()` sets up everything marked inside
  that page, scoped to it, and cleans up when the page leaves.
- **Each page scrolls on its own**, so the triggers use the page's scroller
  (`useStageGSAP` does this).
- **Never unseen.** A reveal already on screen when the page arrives waits
  for the page to be revealed (the moment its intro starts), so it never
  plays behind the transition.
- **Restored pages.** Back to a page scrolled halfway: what's above the
  restored position is already shown.
- **Lines re-split** when fonts load or the width changes.
- **Reduced motion:** nothing is hidden, nothing moves.
- Above the fold is the page's intro (`useStageGSAP(…, { intro: true })`),
  not a reveal.

## Files

**Adding it:** in a site made with the Continuum CLI, run
`npx create-continuum add scroll-reveals`
(or `npx github:dadateniola/continuum add scroll-reveals`). It copies this folder and sets up
what it needs (shared files, npm packages, stylesheets). The steps below are
for wiring it in, and for adding it by hand.

| File         | What it is     |
| ------------ | -------------- |
| `reveals.ts` | `useReveals()` |

It needs GSAP's ScrollTrigger and SplitText (both in `@/lib/gsap`).

## Adding a kind

Each kind is one `q('[data-reveal="…"]').forEach(…)` block in `reveals.ts`.
Copy the `fade` block, change the selector and the tween, and keep its
`once(…)` trigger, so it waits for the page's reveal like the others.

## Checks

`tests/e2e/page-features.spec.ts` checks that reveals play on a page
restored mid-scroll. The demo's pages use every kind.
