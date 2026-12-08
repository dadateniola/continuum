"use client";

// Imports
import { site } from "@/site";
import { GROUPS } from "@/site/routes";
import Navbar from "@/components/navbar/navbar";
import { Menu } from "@/components/navbar/menu";
import { Loader } from "@/components/loader/loader";
import { Contact } from "@/components/contact/contact";
import { DebugPanel } from "@/recipes/debug-panel/debug-panel";
import { Stages, TransitionProvider } from "@/transition";
import { ScreenLayerHost } from "@/transition/advanced";
import { PictureConfig } from "@/recipes/picture";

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
// Picture defaults for the whole site (recipes/picture/config.tsx). Parallax
// stays off unless a Picture asks; when it does, it travels 6% each way.
// `parallax: true` here would turn it on for every cover image instead.
const PICTURES = { parallaxShift: 6 };

const AppShell = () => {
  return (
    <TransitionProvider site={site}>
      <PictureConfig value={PICTURES}>
        <Menu />
        <Contact />

        {/* Pages: the viewport (one fixed box every stage sits in) */}
        <Stages className="z-1" />

        <Navbar className="z-3" />

        {/* Screen layers (curtains): above the pages and the navbar */}
        <ScreenLayerHost className="z-4" />

        <Loader />

        {/* Dev only (or NEXT_PUBLIC_DEBUG_PANEL=true): transition preview, stack, override, spam */}
        <DebugPanel groups={GROUPS} />
      </PictureConfig>
    </TransitionProvider>
  );
};

export default AppShell;
