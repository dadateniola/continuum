# Push panel

A panel under the pages, uncovered by pushing every page aside: a menu that
slides the site left, a contact sheet that lifts it up. The pages darken,
the panel trails them a little, and its items rise in. A link inside it
navigates while the pages slide back, with the new page's own transition
playing inside them.

```tsx
import { usePushPanel } from "@/recipes/push-panel/push-panel";

const panelRef = useRef<HTMLDivElement>(null);
usePushPanel({ isOpen, axis: "x", panelRef, onClose: close });
```

## Options

| Option     | What it does                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `isOpen`   | Open or closed (your state)                                                                    |
| `axis`     | `"x"`: the pages move left (a panel on the right). `"y"`: they move up (a panel at the bottom) |
| `panelRef` | The panel element                                                                              |
| `onClose`  | Called on Escape, a click on the pages, or a navigation                                        |
| `dim`      | How dark the pages get: 0 to 1. Default 0.4                                                    |

## What it does

- **Moves the viewport** (every page at once) by the panel's width or
  height, and the panel from half its size behind to its place.
- **Modal while open** (`useViewportModal`): the pages are inert, focus moves
  into the panel and is trapped there, Escape closes, focus goes back.
- **Navigation closes it** (`useNavigationStart`): the pages slide back while
  the new page's transition plays inside them.
- **Two panels at once** (opening contact from the menu): each moves its own
  axis.
- **Reduced motion:** opens and closes at once.

## Setup

**Adding it:** in a site made with the Continuum CLI, run
`npx create-continuum add push-panel`
(or `npx github:dadateniola/continuum add push-panel`). It copies this folder and sets up
what it needs (shared files, npm packages, stylesheets). The steps below are
for wiring it in, and for adding it by hand.

1. **A `dim` layer on the viewport,** in the stage config (`defineStage`;
   `site/stage.tsx` in the demo), to darken the pages:

   ```tsx
   const viewportLayers = defineLayers(["dim"]);

   const ViewportLayers = () => (
     <div {...viewportLayers.layer("dim")} className="absolute inset-0 bg-black opacity-0 pointer-events-none" />
   );

   export const stage = defineStage({ …, viewport: { Layers: ViewportLayers } });
   ```

   Without it, the pages don't darken. Everything else works.

2. **The panel**, rendered once in the app shell: `fixed`, under the pages
   (a lower z-index than the viewport), hidden at first, a dialog:

   ```tsx
   <div
     ref={panelRef}
     role="dialog"
     aria-modal="true"
     aria-label="Menu"
     inert={!isOpen}
     className="fixed inset-y-0 right-0 z-0 w-[min(36rem,100vw)] invisible bg-black text-white"
   >
     <p data-panel-item>…</p>
     <ul>…</ul>
   </div>
   ```

   Mark what should rise in with `data-panel-item`.

3. **Close on a link to the current page** yourself (nothing navigates):
   `onClick={() => href === pathname && close()}`.

## Files

| File            | What it is              |
| --------------- | ----------------------- |
| `push-panel.ts` | `usePushPanel(options)` |

## Checks

The demo's menu (`components/navbar/menu.tsx`) and contact sheet
(`components/contact/contact.tsx`) use it. `tests/e2e/shell.spec.ts` checks
opening and closing, the hand-off between the two, links, and the focus
trap.
