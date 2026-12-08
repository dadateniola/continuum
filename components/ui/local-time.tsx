"use client";

import { useSyncExternalStore } from "react";

// A clock ticking once a minute (shared by every LocalTime on the page)
const subscribe = (listener: () => void) => {
  const id = window.setInterval(listener, 15_000);
  return () => window.clearInterval(id);
};

/** The current time somewhere ("09:41"), updated as the minutes pass. */
export const LocalTime = ({ timeZone }: { timeZone: string }) => {
  const time = useSyncExternalStore(
    subscribe,
    () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
      }).format(Date.now()),
    // Server: no time (it would be the build's, and never match)
    () => "--:--",
  );

  return <time suppressHydrationWarning>{time}</time>;
};
