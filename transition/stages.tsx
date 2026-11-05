"use client";

import { memo } from "react";

// Imports
import { Stage } from "./stage";
import { renderRoute } from "@/routes";
import { useTransitionEngine } from "./engine";

// Memoised so engine updates never re-render mounted pages.
const RouteContent = memo(function RouteContent({ path }: { path: string }) {
  return renderRoute(path);
});

export const Stages = () => {
  const { state } = useTransitionEngine();
  const topId = state.entries.at(-1)?.id;

  // Oldest first: DOM order is stacking order, so the newest stage is on top.
  return state.entries.map((entry) => (
    <Stage key={entry.id} entry={entry} isTop={entry.id === topId}>
      <RouteContent path={entry.path} />
    </Stage>
  ));
};
