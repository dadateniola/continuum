# Tests

Browser tests for the transition engine and the demo site, written with
[Playwright Test](https://playwright.dev/docs/intro). They drive the site the
way a visitor would (clicks, Back, the menu, rapid navigation) and check what
the engine promises.

## Running them

Once, to download the browser the tests use:

```bash
npx playwright install chromium
```

Then:

```bash
npm run test:e2e        # against a production build (what visitors get)
npm run test:e2e:dev    # against next dev (React Strict Mode runs effects twice)
```

Each command builds or starts the site by itself, on port 3230 (production)
or 3231 (dev), with the debug panel on. If a server is already running on that
port it's reused, so stop your own `next dev` there first, or it will be
tested instead.

After a run, `npx playwright show-report` opens the results in a browser. A
failed test keeps a screenshot and a trace (a step-by-step recording you can
open with `npx playwright show-trace <file>`) in `test-results/`.

## What every test checks

- **No console errors or warnings.** Any page error, `console.error` or
  `console.warn` fails the test. Exceptions are listed in `e2e/helpers.ts`
  (`ALWAYS_ALLOWED`), each with its reason; a test can allow more with
  `test.use({ allowedConsole: [...] })`.
- **A clean finish** after every navigation (`expectSettled`): one page on
  screen at the right path, no shared-element copies, no inline styles left on
  the viewport, stages, layers or scrollers, nothing hidden, the title at rest.

## Projects

Each spec runs in up to three setups (Playwright "projects"):

| Project | What it is |
| --- | --- |
| `desktop` | Chrome at 1440 × 900 |
| `reduced-motion` | the same, with "reduce motion" on: every transition is a short fade |
| `mobile` | a Pixel 7 (only `mobile.spec.ts`) |

Run one with `npm run test:e2e -- --project=desktop`, or one file with
`npm run test:e2e -- tests/e2e/shell.spec.ts`.

## The specs

| File | Covers |
| --- | --- |
| `e2e/first-load.spec.ts` | the loader covers the first paint and the first intro waits for it; reduced motion; 404 status and page |
| `e2e/navigation.spec.ts` | card → project and next-project band flights, Back twice (scroll restored, flights back), the lift fallback when no pair is on screen, rapid navigation |
| `e2e/shell.spec.ts` | the menu and contact push panels: pages pushed and inert, focus moved in and trapped, Escape, click-to-close, menu → contact hand-off, navigating from the menu |
| `e2e/page-features.spec.ts` | nothing left hidden at a restored scroll position; the Projects index hover preview in the page's portal slot |
| `e2e/mobile.spec.ts` | menu, Projects and a project on a phone, with no sideways scroll |
| `e2e/helpers.ts` | the console guard, `expectSettled` and small helpers |

## Writing a new test

Import `test` and `expect` from `./helpers` (not from `@playwright/test`), so
the console guard applies. Start with `openFirstPage(page, path)`, navigate,
then `expectSettled(page, { path })`. Prefer waiting on a condition
(`expect(...).toBeVisible()`, `expect.poll`) over fixed timeouts: animations
take as long as they take.
