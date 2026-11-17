"use client";

// Imports
import { site } from "@/site";
import Navbar from "@/components/navbar/navbar";
import { DebugPanel } from "@/components/debug/debug-panel";
import { ViewportTests } from "@/components/demo/viewport-tests";
import { Stages, ScreenLayerHost, TransitionProvider } from "@/transition";

// Client boundary: the site config holds functions, which can't be passed
// from a server layout.
const AppShell = () => {
  return (
    <TransitionProvider site={site}>
      {/* Pages: the viewport (one fixed box every stage sits in) */}
      <Stages className="z-1" />

      {/* Fixed UI that must sit above every page (modals, menus, sheets):
          add a portal root here at z-2 and render into it with createPortal. */}

      <Navbar className="z-3" />

      {/* Screen layers (curtains): above the pages and the navbar */}
      <ScreenLayerHost className="z-4" />

      {/* Test UI for the viewport: a menu (takeover) and a sheet in two modes */}
      <ViewportTests />

      {/* Dev only (or NEXT_PUBLIC_DEBUG_PANEL=true): transition preview, stack, override, spam */}
      <DebugPanel />
    </TransitionProvider>
  );
};

export default AppShell;
