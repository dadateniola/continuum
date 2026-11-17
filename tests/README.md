# Tests

Browser checks for the transition engine, written as plain Playwright
scripts. Each one drives the site the way a visitor would (clicks, Back,
the menu, rapid navigation) and prints what it saw: which pages were on
screen mid-transition, and the final state, which must have no leftover
inline styles, no hidden shared elements, no stray flight copies and no
console errors or warnings.

## Running them

Once, to install Playwright and its browser (not a project dependency):

```bash
npm i -D playwright
npx playwright install chromium
```

Then, in one terminal, a production build with the debug panel (some
checks use its "Spam" button):

```bash
NEXT_PUBLIC_DEBUG_PANEL=true npm run build
npx next start -p 3230
```

In another, any script, with the port:

```bash
node tests/probes/transitions.js 3230                # normal motion
node tests/probes/transitions.js 3230 reduce         # reduced motion
node tests/probes/transitions.js 3230 no-preference shots   # + screenshots into ./shots
node tests/probes/restore-preview-mobile.js 3230
```

`npm run dev` works too (React Strict Mode runs effects twice, which is
worth checking), on its own port.

Read the output: every `FINAL` line should show one stage, `"flights":0`,
`"leftover":[]`, `"hiddenShared":0`, and the run should end with
`errors/warnings: []`.

## What's covered

- `probes/transitions.js`: first load (loader, intro); card → project hero
  (shared element); next-project band → hero; Back twice (scroll restored,
  hero flies back into the card / band); navigating from the open menu
  (pages slide back while the lift plays inside); contact from under;
  menu → contact hand-off and click-to-close; spamming links.
- `probes/restore-preview-mobile.js`: reveals above a restored scroll
  position aren't left hidden; the Projects index hover preview (rendered in
  the page's portal slot); a phone-sized pass (menu, Projects, a project).

## Legacy

`legacy/` holds the checks written against the earlier demo (Atelier,
Reserve, Glasshouse). Those pages are gone from this branch; the scripts
still run on the `feat/continuum-sites` branch, and show how each engine
feature was first tested (stale pages, mix mode, portals, reduced motion,
the per-frame flicker check, the viewport takeover demo).
