"use client";

// The client boundary: the site config holds components, which a server
// layout can't pass to a client component. Fixed UI (a navbar, a menu) goes
// here too, next to <Stages />: inside a page, `position: fixed` isn't
// fixed (stages are transformed).

// Imports
import { site } from "./site";
import { Stages, TransitionProvider } from "@/transition";

const Shell = () => (
  <TransitionProvider site={site}>
    <Stages />
  </TransitionProvider>
);

export default Shell;
