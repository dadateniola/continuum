# Modals and portals

**What it's for:** a page's own overlays (a lightbox, a sheet, a floating
button) that should move with the page during transitions and lock it while
open.

## The smallest code

<!-- example: docs/examples/modal.tsx -->
```tsx
// docs/examples/modal.tsx
"use client";

import { useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { Presence, StagePortal } from "@/transition";
import { useStageModal } from "@/transition/advanced";

const Lightbox = () => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useStageModal(isOpen, { ref, onClose: () => setIsOpen(false) });

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open
      </button>
      <StagePortal>
        <Presence
          show={isOpen}
          animation={(el) =>
            gsap.from(el, { opacity: 0, duration: 0.3 })
          }
        >
          <div
            ref={ref}
            role="dialog"
            aria-modal="true"
            className="absolute inset-0 grid place-items-center bg-black/80"
          >
            <button type="button" onClick={() => setIsOpen(false)}>
              Close
            </button>
          </div>
        </Presence>
      </StagePortal>
    </>
  );
};

export default Lightbox;
```

## What happens

**`<StagePortal>`** renders its children into the page's portal slot: inside
the stage, above the page content whatever z-index the content uses, and
below the stage's layers. So the modal moves, clips and dims with every
transition, and leaves with its page. The slot fills the stage, which fills
the screen: position children with `absolute`.

**`useStageModal(isOpen, { ref, onClose })`** gives it modal behaviour while
`isOpen`:

- the page content is inert (no clicks, no focus) and doesn't scroll;
- focus moves into `ref`, and Tab stays inside it;
- Escape calls `onClose`;
- when the last modal closes, focus goes back where it was.

**`<Presence show animation>`** keeps its content mounted until its closing
animation ends. `animation` builds the opening animation once; it plays
forward to open and backward to close, so closing half-way through opening
never jumps.

## Rules

- Inside a page, never `position: fixed` or `createPortal(…, document.body)`:
  the overlay would stay behind when the page leaves. Use `StagePortal`.
- UI that must stay across pages (a site menu) belongs in the shell, with
  `useViewportModal` instead ([Menus and the viewport](viewport.md)).
- In `Presence`, animate `opacity`, not `autoAlpha`: hidden elements can't
  take focus.
- `Presence` animates its child's single root element.

## Next

[Menus and the viewport](viewport.md)
