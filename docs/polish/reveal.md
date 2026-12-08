# Reveal timing

**What it's for:** overlapping a page's intro with the transition that
brings it in, so the page arrives already moving rather than waiting for the
transition to finish.

## The smallest code

```ts
defineTransition({
  enter: ({ stage }) => gsap.fromTo(stage, { yPercent: 100 }, { yPercent: 0, duration: 1 }),
  reveal: 0.6, // seconds into enter
});
```

## What happens

The page is **revealed** `reveal` seconds into `enter`. At that moment:

- the page's intro (`useStageGSAP(…, { intro: true })`) plays;
- anything else waiting on `useStage().onReveal` runs.

Without `reveal`, the page is revealed when `enter` ends.

| Event | Revealed |
| --- | --- |
| navigation with `reveal` | that many seconds into `enter` |
| navigation without it | when `enter` ends |
| first load | at once, or when every `useIntroHold` is released |
| reduced motion | as soon as `enter` starts; the intro jumps to its end |
| cut off before its reveal | as it starts leaving |

Each preset has one: `fade` at 0.3s, `slide` at 0.6s, `uncover` at 0.5s, and
so on. Pick the moment the page is visible enough for movement on it to read.

## Rules

- `reveal` is in seconds, measured from the start of `enter`.
- Past the end of `enter` it's the same as leaving it out.
- `reveal: 0` reveals the page as `enter` starts.
- A page cut off before its reveal is revealed as it starts leaving, so its
  intro never stays frozen at its start.

## Next

[Reduced motion](reduced-motion.md)
