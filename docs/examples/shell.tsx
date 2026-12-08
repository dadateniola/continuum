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
