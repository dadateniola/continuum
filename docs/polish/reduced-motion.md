# Reduced motion

**What it's for:** visitors whose system asks for less motion. The engine
handles most of it; this page lists what it does and what's left to you.

## The smallest code

Nothing: it's on. To use one of your own transitions instead of the built-in
crossfade:

```ts
defineSite({ routes, transitions: { fade, softFade }, reducedMotion: "softFade" });
```

## What happens

The setting is read on every navigation, so changing it takes effect without
a reload.

| | Under reduced motion |
| --- | --- |
| Transitions | every one is swapped for `reducedMotion`, or the built-in crossfade (0.25s, nothing moves) |
| Page intros | jump to their end |
| Smooth scroll | off (native scrolling) |
| `Presence` | opens and closes at once |
| Takeovers | still run, with `ctx.reducedMotion` true: they should finish at once |

`prefersReducedMotion()` from `@/transition` reads the setting, for your own
animations (false on the server).

## Rules

- Your own `useStageGSAP` animations that aren't intros (scroll-triggered
  ones, loops) are up to you: check `prefersReducedMotion()` and skip or
  shorten them.
- A takeover (`useNavigationTakeover`) must check `ctx.reducedMotion`: it
  closes your UI, so it can't be replaced, but it can be instant.
- Test both: the test suites run every project with and without reduced
  motion.

## Next

[Modals and portals](modals.md)
