# Scrolling

**What it's for:** how pages scroll, how to scroll one from code, and how to
turn smooth scrolling off.

## The smallest code

<!-- example: docs/examples/scroll-to.tsx -->
```tsx
// docs/examples/scroll-to.tsx
"use client";

import { useStage } from "@/transition";

const BackToTop = () => {
  const { scrollTo } = useStage();

  return (
    <button type="button" onClick={() => scrollTo(0)}>
      Back to top
    </button>
  );
};

export default BackToTop;
```

## What happens

The document never scrolls. Each page scrolls inside its own stage, with its
own smooth scroll (Lenis), so a leaving page keeps its position while the new
one starts at the top.

- **Smooth scroll** runs only while the page is active and unlocked (no
  modal open). It's paused during transitions.
- **Back/Forward** restore each page's scroll position before it enters.
  Links and `router.push` start at the top.
- **`scrollTo(target, options)`** from `useStage()` scrolls this page to a
  number (px) or an element in it. It uses smooth scroll when the page has
  it; `{ immediate: true }` jumps.
- **`useStage().lenisRef.current`** is the page's Lenis instance, or null
  without smooth scrolling (read it in effects and handlers).

**Turning smooth scroll off:**

```ts
defineSite({ routes, smoothScroll: false });
```

Pages then scroll natively. Everything else (ScrollTrigger, `scrollTo`,
restored positions) works the same.

**Tuning it:** pass Lenis options instead, e.g.
`smoothScroll: { lerp: 0.1 }`. The engine sets `wrapper`, `content` and
`autoRaf` itself.

Visitors who prefer reduced motion get native scrolling either way.

## Rules

- Call `scrollTo` in effects and handlers, not during render.
- Don't scroll `window` or `document.documentElement`: they don't move.
- Anchor links within a page: call `scrollTo(element)` in the click handler.

## Next

[Interruptions](../polish/interruptions.md)
