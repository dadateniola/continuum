# Install

**What it's for:** connecting the engine to a Next.js app. After this, every
navigation between your pages fades.

**Starting a new site?** One command, from any folder, makes a new project
with this setup, two pages, Tailwind and tests, and installs its packages:

```bash
npm create continuum@latest my-site
cd my-site && npm run dev
```

Recipes come later, one command each (`npx create-continuum add picture`).
Without npm, the same commands run from GitHub:
`npx github:dadateniola/continuum create my-site`. See [the CLI](../../cli/README.md). The rest of this page is what
that project contains, for adding the engine to an existing app by hand.

## The smallest code

You need Next.js (App Router), React 19, GSAP and Lenis:

```bash
npm install gsap @gsap/react lenis
```

Copy `transition/` and `lib/gsap.ts` into your project (the engine imports
GSAP from `@/lib/gsap`, where the plugins are registered once).

Then three files of your own. The config, which lists every page:

<!-- example: docs/examples/site.ts -->
```ts
// docs/examples/site.ts
import { defineSite } from "@/transition";
import { Home, About } from "./pages";

export const site = defineSite({
  routes: [
    { path: "/", component: Home },
    { path: "/about", component: About },
  ],
});
```

A client component that renders the engine. It's separate because the config
holds components, which a server layout can't pass to a client component:

<!-- example: docs/examples/shell.tsx -->
```tsx
// docs/examples/shell.tsx
"use client";

import { site } from "./site";
import { Stages, TransitionProvider } from "@/transition";

const Shell = () => (
  <TransitionProvider site={site}>
    <Stages />
  </TransitionProvider>
);

export default Shell;
```

And the layout of a route group, `app/(pages)/layout.tsx`:

<!-- example: docs/examples/layout.tsx -->
```tsx
// docs/examples/layout.tsx
import Shell from "./shell";

const PagesLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <Shell />
    {children}
  </>
);

export default PagesLayout;
```

Two more files go in that group, copied as they are. A catch-all page,
`app/(pages)/[[...slug]]/page.tsx`, which only decides the status code (404
for unknown paths), the title, and which paths are built statically:

<!-- example: docs/examples/catch-all-page.tsx -->
```tsx
// docs/examples/catch-all-page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "./site";
import { listPaths, matchRoute, routeTitle } from "@/transition/server";

// Unknown paths throw notFound() during render
export const instant = false;

type Props = { params: Promise<{ slug?: string[] }> };

const toPath = (slug: string[] = []) => `/${slug.join("/")}`;

export const generateStaticParams = () =>
  listPaths(site.routes).map((path) => ({
    slug: path.split("/").filter(Boolean),
  }));

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const match = matchRoute(site.routes, toPath((await params).slug));
  return { title: match ? routeTitle(match) : "Not found" };
};

// The engine renders the page; this only sets the status code
const SlugPage = async ({ params }: Props) => {
  if (!matchRoute(site.routes, toPath((await params).slug))) notFound();
  return null;
};

export default SlugPage;
```

And `app/(pages)/not-found.tsx`, which renders nothing (the engine draws the
404 page):

```tsx
const NotFoundSlot = () => null;
export default NotFoundSlot;
```

`tests/minimal-site` in this repo is exactly this setup, and the tests run
against it.

## What happens

The engine renders every page itself, inside the shell. Next still handles
the URL, the status code, the title and static generation, through the
catch-all page. Navigating with `<Link>` (or `router.push`, or Back/Forward)
fades the new page in over the old one.

The engine brings its own base CSS (a `<style>` React places in the head, in
the `components` cascade layer), so it doesn't need Tailwind. Your pages can
use any styling.

## Rules

- **Pages are routes in the config, not folders in `app/`.** A page folder
  added to `app/` bypasses the engine: no transition, no stage. Keep `app/`
  to the files above (plus API routes and the like).
- The document never scrolls; each page scrolls inside its own stage. See
  [Scrolling](../inside-pages/scrolling.md).
- `position: fixed` inside a page isn't fixed to the screen (stages are
  transformed). Put fixed UI (a navbar) in the shell, next to `<Stages />`.

## Next

[Your first transition](first-transition.md)
