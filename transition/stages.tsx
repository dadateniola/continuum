"use client";

import { memo, createElement } from "react";

// Types
import type { SiteConfig } from "./types";

// Imports
import { Stage } from "./stage";
import { matchRoute } from "./routing";
import { newestEntry, useTransitionEngine } from "./engine";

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
  const newestId = newestEntry(state.entries)?.id;

  // Bottom → top: DOM order is stacking order. The newest page is on top,
  // unless its transition put it underneath ("under").
  return state.entries.map((entry) => (
    <Stage key={entry.id} entry={entry} isTop={entry.id === newestId}>
      <RouteContent path={entry.path} site={site} />
    </Stage>
  ));
};
