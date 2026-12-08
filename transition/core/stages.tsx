"use client";

import { memo, createElement } from "react";

// Types
import type { ResolvedSite } from "./site";

// Imports
import { cn } from "@/utils/cn";
import { Stage } from "./stage";
import { matchRoute } from "./routing";
import { newestEntry } from "./navigation";
import { useTransitionEngine } from "./provider";

// Memoised (props: path + a stable site object) so engine updates never
// re-render mounted pages.
const RouteContent = memo(function RouteContent({
  path,
  site,
}: {
  path: string;
  site: ResolvedSite;
}) {
  const match = matchRoute(site.routes, path);

  return match
    ? createElement(match.route.component, { params: match.params })
    : createElement(site.notFound);
});

/**
 * The viewport (one fixed box every page sits in) with the stages inside it,
 * plus the site's viewport layers above them. Inert while a viewport modal
 * (an app-shell menu or sheet) is open.
 */
export const Stages = ({ className }: { className?: string }) => {
  const { state, site, setViewport, isViewportLocked } = useTransitionEngine();
  const newestId = newestEntry(state.entries)?.id;
  const viewport = site.stage.viewport;

  return (
    <div
      ref={setViewport}
      data-viewport
      inert={isViewportLocked || undefined}
      className={cn("fixed inset-0 isolate", viewport?.className, className)}
    >
      {/* Bottom → top: DOM order is stacking order. The newest page is on
          top, unless its transition put it underneath ("under"). */}
      {state.entries.map((entry) => (
        <Stage key={entry.id} entry={entry} isTop={entry.id === newestId}>
          <RouteContent path={entry.path} site={site} />
        </Stage>
      ))}

      {viewport?.Layers && createElement(viewport.Layers)}
    </div>
  );
};
