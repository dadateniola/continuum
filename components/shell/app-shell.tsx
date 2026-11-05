"use client";

// Imports
import { site } from "@/site";
import Navbar from "@/components/navbar/navbar";
import { Stages, TransitionProvider } from "@/transition";

// Client boundary: the site config holds functions, which can't be passed
// from a server layout.
const AppShell = () => {
  return (
    <TransitionProvider site={site}>
      {/* Pages */}
      <div className="fixed inset-0 z-1 isolate">
        <Stages />
      </div>

      {/* Portal root goes here later (z-2) */}

      <Navbar />
    </TransitionProvider>
  );
};

export default AppShell;
