"use client";

import { usePathname } from "next/navigation";

// Imports
import Home from "@/components/pages/home";
import Work from "@/components/pages/work";
import About from "@/components/pages/about";
import Contact from "@/components/pages/contact";
import NotFound from "@/components/pages/not-found";

const AppLayout = () => {
  const pathname = usePathname();

  return pathname === "/" ? (
    <Home />
  ) : pathname === "/about" ? (
    <About />
  ) : pathname === "/work" ? (
    <Work />
  ) : pathname === "/contact" ? (
    <Contact />
  ) : (
    <NotFound />
  );
};

export default AppLayout;
