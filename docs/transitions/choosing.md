# Choosing a transition

**What it's for:** different transitions for different pages: one for a
route, one for a section, one for a specific from → to pair.

## The smallest code

<!-- example: docs/examples/choosing.ts -->
```ts
// docs/examples/choosing.ts
import { defineSite } from "@/transition";
import { defineGroup } from "@/transition/advanced";
import { fade, slide, curtain } from "@/transition/presets";
import { Home, About, Work, Project } from "./pages";

type Name = "fade" | "slide" | "curtain";

// A section: paths under /work, sliding by default
const work = defineGroup<Name>({
  id: "work",
  label: "Work",
  base: "/work",
  transition: "slide",
  routes: [
    { path: "", component: Work },
    {
      path: "/:slug",
      component: Project,
      staticParams: () => [{ slug: "one" }, { slug: "two" }],
    },
  ],
});

export const site = defineSite({
  routes: [
    { path: "/", component: Home },
    // Arriving on /about always uses the curtain
    { path: "/about", component: About, transition: "curtain" },
    ...work.routes,
  ],
  transitions: { fade, slide, curtain },
  defaultTransition: "fade",
  // A pair: leaving a project for anything outside /work fades
  resolveTransition: ({ from, to }) => {
    if (from.route?.group === "work" && to.route?.group !== "work") {
      return "fade";
    }
    return undefined;
  },
});
```

## What happens

For each navigation the engine asks, in order, and takes the first answer:

0. **A takeover**, if some UI has one active (a menu that runs the next
   navigation itself; see [Menus and the viewport](../polish/viewport.md)).
1. **`resolveTransition(ctx)`**, if the site has one. It gets the same
   context as transitions (`from`, `to`, `direction`, `traverse`) and returns
   a name, or `undefined` to pass.
2. **The destination route's `transition`.** A group's `transition` is the
   default for its routes; a route's own wins.
3. **`defaultTransition`** (`"fade"` if not set).

Then, if the visitor prefers reduced motion, the answer is swapped for the
reduced-motion transition (see [Reduced motion](../polish/reduced-motion.md)).

The answer is worked out once and shared by every page the navigation moves,
so even a random pick in `resolveTransition` stays consistent.

**Groups.** `defineGroup` prefixes its routes' paths with `base`, stamps
`group: id` on each (so rules can test `route?.group`), and sets the group's
transition as their default. Spread `group.routes` into the site's routes.

## Rules

- `transition` on a route means "arriving here". For "leaving here", or for
  a pair, use `resolveTransition`.
- Names are checked: a route can only name a transition the site lists
  (TypeScript reports the mismatch on the `transitions` object). With groups,
  pass the names as the type argument (`defineGroup<Name>`).
- Route patterns (`/work/:slug`) need `staticParams`: the params that exist.
  Others are 404s.

## Next

[Over and under](order.md)
