"use client";

// Client boundary: the site config holds components (functions), which a
// server layout can't pass to a client component.

// Imports
import { site } from "./site";
import { Stages, TransitionProvider } from "@/transition";

const Shell = () => (
  <TransitionProvider site={site}>
    <Stages />
  </TransitionProvider>
);

export default Shell;
