# How it works

**What it's for:** the model behind everything else. Five minutes here saves
guessing later.

## The smallest picture

```
viewport  (fixed, fills the screen)
├── stage  /about      ← entering, on top
│   ├── scroller       ← scrolls
│   │   └── content    ← your page component
│   ├── portal slot    ← the page's modals (StagePortal)
│   └── layers         ← overlay, curtain… (your stage config)
└── stage  /           ← leaving, underneath
```

## What happens

**Stages.** Each page renders inside its own stage: a full-screen box with
its own scroller. During a transition two (or more) stages are mounted at
once, and the transition animates them.

**The stack.** The engine keeps the mounted pages as a stack. A navigation
adds a page and starts the others leaving. Click again before it ends and
another page is added on top; the engine keeps up to `maxStages` (4) and
drops the oldest. Pages are removed once the newest has fully entered.

**Routes in config.** Pages are listed in `defineSite({ routes })`, not as
folders in `app/`. That lets the engine keep the old page mounted while the
new one animates in, which Next's router doesn't do on its own. The order of
`routes` is also the page order: `direction` is 1 moving down the list and -1
moving up.

**One decision per navigation.** When the URL changes, the engine works out
the transition once (see [Choosing a transition](../transitions/choosing.md))
and gives the same answer to the entering page and every leaving one.

**One navigation, in order:**

1. The URL changes; the engine picks the transition.
2. The new page is added to the stack; older pages start leaving.
3. The new stage mounts: scroll position restored (Back/Forward only), the
   page's hooks run, then `enter` runs. Each leaving page runs `exit`.
4. At the `reveal` point the page's intro starts.
5. When `enter` ends the page is active: its animated styles are reverted,
   ScrollTrigger refreshes, smooth scroll starts, focus moves to its `h1`
   (not on first load), and the pages below are removed.

The browser tests in `tests/e2e` check each step.

## Rules

- Pages are routes, not `app/` folders.
- The document never scrolls; pages do. ScrollTrigger and Lenis are set up
  per page for you (see [Animating a page](../inside-pages/animating.md)).
- Anything fixed to the screen goes in the shell, outside the stages.

## Next

[Presets](../transitions/presets.md)
