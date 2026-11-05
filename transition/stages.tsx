"use client";

import { memo, createElement } from "react";

// Types
import type { SiteConfig } from "./types";

// Imports
import { Stage } from "./stage";
import { matchRoute } from "./routing";
import { useTransitionEngine } from "./engine";

// Memoised (props: path + a stable site object) so engine updates never
// re-render mounted pages.
const RouteContent = memo(function RouteContent({
  path,
  site,
}: {
  path: string;
  site: SiteConfig;
}) {
  const match = matchRoute(site.routes, path);

  return match
    ? createElement(match.route.component, { params: match.params })
    : createElement(site.notFound);
});

export const Stages = () => {
  const { state, site } = useTransitionEngine();
  const topId = state.entries.at(-1)?.id;

  // Oldest first: DOM order is stacking order, so the newest stage is on top.
  return state.entries.map((entry) => (
    <Stage key={entry.id} entry={entry} isTop={entry.id === topId}>
      <RouteContent path={entry.path} site={site} />
    </Stage>
  ));
};
