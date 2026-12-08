"use client";

// Imports
import { site } from "@/site";
import Navbar from "@/components/navbar/navbar";
import { Menu } from "@/components/navbar/menu";
import { Loader } from "@/components/loader/loader";
import { Contact } from "@/components/contact/contact";
import { DebugPanel } from "@/components/debug/debug-panel";
import { Stages, TransitionProvider } from "@/transition";
import { ScreenLayerHost } from "@/transition/advanced";

// Client boundary: the site config holds functions, which can't be passed
// from a server layout.
//
// Layers, bottom to top:
//   z-0  menu and contact, underneath: the pages move aside to show them
//   z-1  the pages (the viewport)
//   z-2  click-catchers over the pushed pages (close the menu / contact)
//   z-3  navbar
//   z-4  screen layers (curtains)
//   z-5  first-load loader
const AppShell = () => {
  return (
    <TransitionProvider site={site}>
      <Menu />
      <Contact />

      {/* Pages: the viewport (one fixed box every stage sits in) */}
      <Stages className="z-1" />

      <Navbar className="z-3" />

      {/* Screen layers (curtains): above the pages and the navbar */}
      <ScreenLayerHost className="z-4" />

      <Loader />

      {/* Dev only (or NEXT_PUBLIC_DEBUG_PANEL=true): transition preview, stack, override, spam */}
      <DebugPanel />
    </TransitionProvider>
  );
};

export default AppShell;
