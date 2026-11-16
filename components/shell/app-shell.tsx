"use client";

// Imports
import { site } from "@/site";
import Navbar from "@/components/navbar/navbar";
import { DebugPanel } from "@/components/debug/debug-panel";
import { Stages, ScreenLayerHost, TransitionProvider } from "@/transition";

// Client boundary: the site config holds functions, which can't be passed
// from a server layout.
const AppShell = () => {
  return (
    <TransitionProvider site={site}>
      {/* Pages */}
      <div className="fixed inset-0 z-1 isolate">
        <Stages />
      </div>

      {/* Fixed UI that must sit above every page (modals, menus, sheets):
          add a portal root here at z-2 and render into it with createPortal. */}

      <Navbar className="z-3" />

      {/* Screen layers (curtains): above the pages and the navbar */}
      <ScreenLayerHost className="z-4" />

      {/* Dev only (or NEXT_PUBLIC_DEBUG_PANEL=true): transition preview, stack, override, spam */}
      <DebugPanel />
    </TransitionProvider>
  );
};

export default AppShell;
