# Loader

A cover over the page on first load: it plays once (a name, a count, a
progress line…), then lifts away, and the page's intro plays as it's
uncovered. Only on the first load: navigating afterwards never shows it.

## Files

| File            | What it is                                                                  |
| --------------- | --------------------------------------------------------------------------- |
| `use-loader.ts` | `useLoader(animate)`: the engine side. You write the cover and its timeline |

## What the hook does for you

- **Holds the first page's intro** from the first paint (`useIntroHold`), so
  the intro doesn't play under the cover. Call `release()` in your timeline
  where the page starts to show (usually just before the cover lifts).
- **Releases it anyway** when your timeline ends, if you didn't.
- **Reduced motion:** skips your timeline, lets the intro start, and fades
  the cover out in 0.3s.
- **`isDone`:** true once it's over. Render nothing from then on.

## Setup

**Adding it:** in a site made with the Continuum CLI, run
`npx create-continuum add loader`
(or `npx github:dadateniola/continuum add loader`). It copies this folder and sets up
what it needs (shared files, npm packages, stylesheets). The steps below are
for wiring it in, and for adding it by hand.

1. Write the cover as a client component, using the hook:

   ```tsx
   "use client";

   import { gsap } from "@/lib/gsap";
   import { useLoader } from "@/recipes/loader/use-loader";

   export const Loader = () => {
     const { rootRef, isDone } = useLoader(
       ({ root, q, release }) =>
         gsap
           .timeline()
           .from(q("[data-word]"), {
             yPercent: 110,
             duration: 1,
             stagger: 0.06,
             ease: "expo.out",
           })
           .to({}, { duration: 0.8 }) // hold for a moment
           .add(release) // the page's intro starts…
           .to(root, {
             clipPath: "inset(0% 0% 100% 0%)",
             duration: 1.2,
             ease: "expo.inOut",
           }), // …as it lifts
     );

     if (isDone) return null;

     return (
       <div
         ref={rootRef}
         data-loader
         aria-hidden
         className="fixed inset-0 z-50 bg-black text-white grid place-items-center"
       >
         <span className="overflow-hidden">
           <span data-word className="block text-6xl">
             Studio
           </span>
         </span>
       </div>
     );
   };
   ```

2. Render it once in the app shell, inside `TransitionProvider` (anywhere:
   it's `fixed`):

   ```tsx
   <TransitionProvider site={site}>
     <Loader />
     <Stages />
   </TransitionProvider>
   ```

3. Give pages an intro that waits for it: `useStageGSAP(…, { intro: true })`.

## Tips

- **Start states inline** (`style={{ transform: "translateY(110%)" }}`), not
  only in the timeline: the cover is in the server HTML, and inline styles
  are there from the first paint.
- **A hero image the intro is built around:** give its Picture `holdIntro`.
  The intro then waits for the cover and for the image.
- Keep it short: about 2 to 3 seconds in all.

## Checks

The demo's loader (`components/loader/loader.tsx`) is built on this hook.
`tests/e2e/first-load.spec.ts` checks that the intro waits for the loader,
and that reduced motion skips it.
