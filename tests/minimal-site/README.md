# Minimal site (tests only)

A separate Next app the tests run against, using the engine and recipes from
the repo root. Two jobs:

- **Level 0** (`/`, `/about`): the smallest site the engine supports. Its
  config (`site.ts`) is routes and nothing else: no transitions, no stage, no
  404 page, no labels. `tests/e2e/minimal.spec.ts` checks that the defaults
  work on their own; every navigation fades.
- **Picture test pages** (`/picture-lab`, `/picture-hold`): every Picture
  variation, including images served late on purpose by
  `app/api/picture-lab` and broken ones, for `tests/e2e/picture.spec.ts`.
  They live here so the demo site carries no test pages.

The files that matter for level 0 are `site.ts` (the whole config),
`shell.tsx` (the client boundary) and `app/(pages)/layout.tsx`. The
catch-all page is the same as the demo's.

```bash
npx next dev tests/minimal-site -p 3232
```
