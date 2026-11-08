// Every page on the site, in one list. Adding a page = a component + one line.
// Used by the server (404s, static params, titles), the stages and the navbar.
//
// Continuum is an index plus three small sites, each a group under its own
// prefix. Their order here is the page order (00–09).

// Types
import type { TransitionName } from "./transitions";

// Imports
import { defineGroup, type RouteDefinition } from "@/transition";

// Pages: Index
import IndexPage from "@/components/pages/index/index";

// Pages: Atelier
import AtelierHome from "@/components/pages/atelier/home";
import AtelierWork from "@/components/pages/atelier/work";
import AtelierCase from "@/components/pages/atelier/case";
import { PROJECTS, getProject } from "@/components/pages/atelier/data";

// Pages: Reserve
import ReserveLanding from "@/components/pages/reserve/landing";
import ReserveJournal from "@/components/pages/reserve/journal";
import ReserveCollection from "@/components/pages/reserve/collection";
import { JOURNAL, getJournalEntry } from "@/components/pages/reserve/data";

// Pages: Glasshouse
import GlasshouseHome from "@/components/pages/glasshouse/home";
import GlasshouseEnquire from "@/components/pages/glasshouse/enquire";
import GlasshouseCollection from "@/components/pages/glasshouse/collection";

export { default as NotFound } from "@/components/pages/not-found";

// 00 — The hub that links to the three sites
const index = defineGroup<TransitionName>({
  id: "index",
  label: "Continuum",
  base: "/",
  transition: "slide",
  routes: [{ path: "", label: "Index", title: "Index", component: IndexPage, nav: true }],
});

// I — Design studio. Planned: rows stagger in under a lifting curtain;
// Work → Case grows the row image into the hero; Case → next case scrolls on.
const atelier = defineGroup<TransitionName>({
  id: "atelier",
  label: "Atelier",
  base: "/atelier",
  transition: "push",
  routes: [
    { path: "", label: "Atelier", title: "Atelier", component: AtelierHome, nav: true },
    { path: "/work", label: "Work", title: "Work · Atelier", component: AtelierWork, transition: "parallax" },
    {
      path: "/work/:slug",
      label: "Case",
      component: AtelierCase,
      transition: "split",
      staticParams: () => PROJECTS.map(({ slug }) => ({ slug })),
      title: ({ slug }) => `${getProject(slug)?.title} · Atelier`,
    },
  ],
});

// II — Retreat. Planned: slow soft fades (0.96 → 1); Landing → Collection
// wipes blush to forest; Collection → Journal clip-expands a card image.
const reserve = defineGroup<TransitionName>({
  id: "reserve",
  label: "Reserve",
  base: "/reserve",
  transition: "radialCover",
  routes: [
    { path: "", label: "Reserve", title: "Reserve", component: ReserveLanding, nav: true },
    { path: "/collection", label: "Collection", title: "Collection · Reserve", component: ReserveCollection, transition: "radialReveal" },
    {
      path: "/journal/:slug",
      label: "Journal",
      component: ReserveJournal,
      transition: "cardSwipe",
      staticParams: () => JOURNAL.map(({ slug }) => ({ slug })),
      title: ({ slug }) => `${getJournalEntry(slug)?.title} · Reserve`,
    },
  ],
});

// III — Architectural glass. Planned: pages swipe sideways under a fixed pill
// nav; Home → Collection scales out and slides; Collection → Enquire splits.
const glasshouse = defineGroup<TransitionName>({
  id: "glasshouse",
  label: "Glasshouse",
  base: "/glasshouse",
  transition: "slider",
  routes: [
    { path: "", label: "Glasshouse", title: "Glasshouse", component: GlasshouseHome, nav: true },
    { path: "/collection", label: "Collection", title: "Collection · Glasshouse", component: GlasshouseCollection },
    { path: "/enquire", label: "Enquire", title: "Enquire · Glasshouse", component: GlasshouseEnquire },
  ],
});

export const GROUPS = [index, atelier, reserve, glasshouse];

export const routes: RouteDefinition<TransitionName>[] = GROUPS.flatMap(
  (group) => group.routes,
);
