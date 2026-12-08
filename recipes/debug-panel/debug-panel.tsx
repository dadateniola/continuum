"use client";

// The transition debug panel: the current page, what the link under the
// pointer would do (its transition and why), the stack of stages, a picker
// to force any transition (or a random one each time), and a Spam button
// that jumps between pages faster than transitions finish.
//
// Shown in development, or in a production build with
// NEXT_PUBLIC_DEBUG_PANEL=true. Reads the engine only through
// useTransitionEngine and the route helpers.

import {
  useRef,
  useState,
  useEffect,
  useCallback,
  useSyncExternalStore,
} from "react";
import { usePathname, useRouter } from "next/navigation";

// Types
import type {
  Navigation,
  StageEntry,
  ResolvedSite,
} from "@/transition/advanced";
import type { DebugChoice } from "./debug-store";

// Imports
import { cn } from "@/utils/cn";
import { MIX, debugStore } from "./debug-store";
import { prefersReducedMotion } from "@/transition";
import { REDUCED_MOTION, useTransitionEngine } from "@/transition/advanced";
import {
  listPaths,
  matchRoute,
  routeTitle,
  resolveTransition,
  createTransitionContext,
} from "@/transition/server";

// Constants
// Shown in development, or in a production build with NEXT_PUBLIC_DEBUG_PANEL=true.
const ENABLED =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_DEBUG_PANEL === "true";

const SPAM_COUNT = 8;
const SPAM_INTERVALS = [80, 150, 300, 600];

/** A route group's id and name, for labels (`defineGroup`'s groups). */
type GroupLabel = { id: string; label: string };

// Helpers
/** What happens if the user follows `href` from `pathname`. */
const describeLink = (
  href: string,
  pathname: string,
  site: ResolvedSite,
  getTakeoverName: () => string | null,
  groupLabel: (id?: string) => string | undefined,
) => {
  const url = new URL(href, window.location.href);

  if (url.origin !== window.location.origin) {
    return { kind: "external" as const, to: url.href };
  }

  const to = url.pathname;
  if (to === pathname) return { kind: "same" as const, to };

  const toMatch = matchRoute(site.routes, to);
  const toRoute = toMatch?.route ?? null;

  const ctx = createTransitionContext(site, pathname, to);
  const choice = debugStore.getForcedTransition();

  // Mix: the pick happens when the navigation starts. Resolving here would
  // use it up (and be random on every render).
  let name = "random";
  let source = "mix";

  // A takeover (an open menu) runs every navigation, then reduced motion
  // replaces every transition, debug override included
  const takeover = getTakeoverName();
  if (takeover) {
    name = takeover;
    source = "takeover";
  } else if (prefersReducedMotion()) {
    name = site.reducedMotion ?? REDUCED_MOTION;
    source = "reduced motion";
  } else if (choice !== MIX) {
    name = resolveTransition(site, ctx).name;
    const rule = site.resolveTransition?.(ctx);

    source = choice
      ? "forced (debug)"
      : rule
        ? "pair rule"
        : toRoute?.transition
          ? `route${toRoute.group ? ` / ${groupLabel(toRoute.group)}` : ""}`
          : "default";
  }

  // The page's title ("Aro Bakehouse · Atelier"); the site is added only when
  // the title doesn't already name it.
  const title = toMatch ? routeTitle(toMatch) : "404";
  const group = groupLabel(toRoute?.group);

  return {
    kind: "page" as const,
    to,
    label: title,
    group: group && !title.includes(group) ? group : undefined,
    transition: name,
    source,
    direction: ctx.direction,
  };
};

const formatDirection = (direction: 1 | -1) =>
  direction === 1 ? "→ forward" : "← back";

/** "cardSwipe → · under (history)" */
const formatNavigation = (navigation: Navigation | null) => {
  if (!navigation) return "—";
  const { transition, ctx, order } = navigation;
  return `${transition} ${ctx.direction === 1 ? "→" : "←"}${order === "under" ? " · under" : ""}${ctx.traverse ? " (history)" : ""}`;
};

// Component
/**
 * Put it inside TransitionProvider (the app shell). `groups` names the
 * route groups (`defineGroup`), to label pages with their group.
 */
export const DebugPanel = ({ groups = [] }: { groups?: GroupLabel[] }) =>
  ENABLED ? <Panel groups={groups} /> : null;

const Panel = ({ groups }: { groups: GroupLabel[] }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { state, site, getTakeoverName } = useTransitionEngine();
  const groupLabel = (id?: string) =>
    groups.find((group) => group.id === id)?.label;
  // Every transition the site can name (the built-in fade included)
  const transitionNames = Object.keys(site.transitions);

  const forced = useSyncExternalStore(
    debugStore.subscribe,
    debugStore.getForcedTransition,
    () => null,
  );

  // States
  const [isOpen, setIsOpen] = useState(true);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [spamInterval, setSpamInterval] = useState(150);
  const [spamLeft, setSpamLeft] = useState(0);

  // Refs
  const panelRef = useRef<HTMLDivElement>(null);

  // Track the link under the pointer (or keyboard focus), outside the panel
  useEffect(() => {
    const onLink = (event: Event) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!link || panelRef.current?.contains(link)) return;
      setHoveredHref((link as HTMLAnchorElement).href);
    };

    document.addEventListener("pointerover", onLink);
    document.addEventListener("focusin", onLink);

    return () => {
      document.removeEventListener("pointerover", onLink);
      document.removeEventListener("focusin", onLink);
    };
  }, []);

  // Spam: jump to a random other page every `spamInterval` ms
  const spam = useCallback(async () => {
    const paths = listPaths(site.routes);
    let current = pathname;

    for (let left = SPAM_COUNT; left > 0; left--) {
      setSpamLeft(left);
      const options = paths.filter((path) => path !== current);
      current = options[Math.floor(Math.random() * options.length)];
      router.push(current);
      await new Promise((resolve) => setTimeout(resolve, spamInterval));
    }

    setSpamLeft(0);
  }, [site.routes, pathname, router, spamInterval]);

  const preview = hoveredHref
    ? describeLink(hoveredHref, pathname, site, getTakeoverName, groupLabel)
    : null;
  const current = matchRoute(site.routes, pathname)?.route;

  // The navigation moving each stage, as the engine stored it when it began.
  const stageNavigation = (entry: StageEntry): Navigation | null =>
    entry.status === "entering"
      ? entry.enteredBy
      : entry.status === "exiting"
        ? entry.exitingBy
        : null;

  return (
    <div
      ref={panelRef}
      className="fixed z-50 bottom-4 left-4 w-80 rounded-md bg-black/85 text-white font-mono text-[11px] leading-normal shadow-lg backdrop-blur"
    >
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="w-full px-3 py-2 flex justify-between uppercase tracking-wider"
      >
        <span>Transition debug</span>
        <span>{isOpen ? "−" : "+"}</span>
      </button>

      {isOpen && (
        <div className="px-3 pb-3 flex flex-col gap-3">
          {/* Now */}
          <section>
            <p className="text-white/50">Now</p>
            <p>
              {pathname} · {current?.label ?? "404"}
              {current?.group && ` · ${groupLabel(current.group)}`}
            </p>
          </section>

          {/* Hovered link */}
          <section>
            <p className="text-white/50">Hovered link</p>
            {!preview && <p className="text-white/40">Hover or focus a link</p>}
            {preview?.kind === "external" && <p>External: {preview.to}</p>}
            {preview?.kind === "same" && (
              <p>{preview.to} · current page, no transition</p>
            )}
            {preview?.kind === "page" && (
              <>
                <p>
                  → {preview.to} · {preview.label}
                  {preview.group && ` · ${preview.group}`}
                </p>
                <p>
                  Transition:{" "}
                  <span className="text-amber-300">{preview.transition}</span>{" "}
                  <span className="text-white/50">({preview.source})</span>
                </p>
                <p>Direction: {formatDirection(preview.direction)}</p>
              </>
            )}
          </section>

          {/* Stack */}
          <section>
            <p className="text-white/50">
              Stack ({state.entries.length}, bottom → top)
            </p>
            <ul>
              {state.entries.map((entry) => (
                <li key={entry.id} className="flex justify-between gap-2">
                  <span className="truncate">
                    #{entry.id} {entry.path}
                  </span>
                  <span
                    className={cn({
                      "text-emerald-300": entry.status === "active",
                      "text-sky-300": entry.status === "entering",
                      "text-rose-300": entry.status === "exiting",
                    })}
                  >
                    {entry.status} · {formatNavigation(stageNavigation(entry))}
                    {entry.stale && " · stale"}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Tools */}
          <section className="flex flex-col gap-2">
            <label className="flex justify-between items-center gap-2">
              <span className="text-white/50">Force transition</span>
              <select
                value={forced ?? ""}
                onChange={(event) =>
                  debugStore.setForcedTransition(
                    (event.target.value || null) as DebugChoice,
                  )
                }
                className="bg-white/10 rounded px-1 py-0.5"
              >
                <option value="">Auto (site rules)</option>
                <option value={MIX}>Mix (random each time)</option>
                {transitionNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex justify-between items-center gap-2">
              <select
                value={spamInterval}
                onChange={(event) =>
                  setSpamInterval(Number(event.target.value))
                }
                className="bg-white/10 rounded px-1 py-0.5"
              >
                {SPAM_INTERVALS.map((ms) => (
                  <option key={ms} value={ms}>
                    every {ms}ms
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={spam}
                disabled={spamLeft > 0}
                className="rounded bg-white/10 px-2 py-0.5 hover:bg-white/20 disabled:opacity-50"
              >
                {spamLeft > 0
                  ? `Spamming… ${spamLeft}`
                  : `Spam ${SPAM_COUNT} pages`}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
