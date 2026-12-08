# Hover preview

A preview that follows the pointer over a list: hover an item (a project in
an index) and its image appears at the pointer and trails it.

## How it behaves

1. **Entering the list:** the preview jumps to the pointer, then scales in.
2. **Moving:** it follows the pointer, trailing slightly (`gsap.quickTo`).
3. **Another item:** its preview swaps in, in place.
4. **Leaving the list:** it keeps following the pointer while it scales out,
   still showing the last item.
5. **Entering again elsewhere:** it jumps to the new spot first, so it never
   glides across the screen from where it left.

Also:

- **A scroll that slides an item under a still pointer** shows the preview
  at the pointer.
- **Keyboard focus on an item** shows its preview beside it.
- **Touch screens:** a tap just follows the link (mouse and pen only).
- **Reduced motion:** no trailing or scaling.

## Files

| File                | What it is                                  |
| ------------------- | ------------------------------------------- |
| `hover-preview.tsx` | `useHoverPreview<T>()` and `<HoverPreview>` |

## Setup

**Adding it:** in a site made with the Continuum CLI, run
`npx create-continuum add hover-preview`
(or `npx github:dadateniola/continuum add hover-preview`). It copies this folder and sets up
what it needs (shared files, npm packages, stylesheets). The steps below are
for wiring it in, and for adding it by hand.

```tsx
import {
  HoverPreview,
  useHoverPreview,
} from "@/recipes/hover-preview/hover-preview";

const ProjectIndex = () => {
  const { active, previewRef, listProps, itemProps } =
    useHoverPreview<Project>();

  return (
    <>
      <ul {...listProps}>
        {projects.map((project) => (
          <li key={project.slug}>
            <Link href={`/projects/${project.slug}`} {...itemProps(project)}>
              {project.title}
            </Link>
          </li>
        ))}
      </ul>

      <HoverPreview ref={previewRef} className="w-64 -ml-32 -mt-40">
        {active && (
          <Picture
            key={active.slug}
            src={active.cover}
            alt=""
            ratio={4 / 5}
            sizes="16rem"
          />
        )}
      </HoverPreview>
    </>
  );
};
```

- `listProps` on the list: leaving it hides the preview.
- `itemProps(item)` on each item's link: hover or keyboard focus previews it.
- `<HoverPreview>`: size it, and offset it from the pointer, with className
  (`-ml-32 -mt-40` centres a 16rem-wide preview above the pointer). Its
  children are whatever shows: usually `active`'s image, keyed so each item
  fades in fresh.
- `useHoverPreview({ lag: 0.6 })`: how far behind the pointer it trails, in
  seconds.

## How it fits the engine

The preview renders in the page's portal slot (`StagePortal`): above the
page's content but inside the page, so it leaves with the page when you
navigate away. The slot fills the page's frame and doesn't scroll, so the
preview is placed straight from the pointer's position on screen.

## Checks

The demo's project index (`components/pages/projects.tsx`) uses it.
`tests/e2e/page-features.spec.ts` checks it jumps to the pointer on entry,
scales out on leaving with its image kept, jumps when entering elsewhere, and
appears at the pointer when a scroll slides a row under it.
