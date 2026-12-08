# Minimal site (level 0)

The smallest site the engine supports, used by `tests/e2e/minimal.spec.ts`
to check that the defaults work on their own: no transitions, no stage, no
404 page, no labels. Every navigation fades.

It's a separate Next app that uses the engine from the repo root. The files
that matter are `site.ts` (the whole config), `shell.tsx` (the client
boundary) and `app/(pages)/layout.tsx`. The catch-all page is the same as the
demo's.

```bash
npx next dev tests/minimal-site -p 3232
```
