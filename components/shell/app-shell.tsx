"use client";

// Imports
import { Stages } from "@/transition/stages";
import Navbar from "@/components/navbar/navbar";
import { defaultAnimation } from "@/animations/default";
import { TransitionProvider } from "@/transition/engine";

// Client boundary: the animation (functions) can't be passed from a server layout.
const AppShell = () => {
  return (
    <TransitionProvider animation={defaultAnimation}>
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
