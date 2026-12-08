"use client";

import Link from "next/link";
import { useRef } from "react";
import { usePathname } from "next/navigation";

// Imports
import { cn } from "@/utils/cn";
import { Picture } from "@/recipes/picture";
import { LocalTime } from "@/components/ui/local-time";
import { ui, useUi } from "@/components/shell/ui-store";
import { usePushPanel } from "@/recipes/push-panel/push-panel";
import { isActiveRoute } from "@/utils/isActiveRoute";
import { PROJECTS, STUDIO } from "@/components/pages/data";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
];

/**
 * The menu: under the pages on the right. Opening slides every page left
 * (the viewport) to uncover it. A link closes it as the new page's own
 * transition plays inside the moving pages. Clicking the pages closes it.
 */
export const Menu = () => {
  const { menu: isOpen } = useUi();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);

  usePushPanel({ isOpen, axis: "x", panelRef, onClose: ui.closeMenu });

  // Same page: nothing navigates, so close by hand
  const onLink = (href: string) => {
    if (href === pathname) ui.closeMenu();
  };

  return (
    <>
      <div
        ref={panelRef}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!isOpen}
        className="gutter fixed inset-y-0 right-0 z-0 w-[min(36rem,100vw)] invisible bg-ink text-paper pt-24 pb-6 md:pb-8 flex flex-col"
      >
        <button
          type="button"
          onClick={ui.closeMenu}
          className="sr-only focus-visible:not-sr-only focus-visible:label focus-visible:absolute focus-visible:top-6 focus-visible:left-8"
        >
          Close menu
        </button>

        <p data-panel-item className="label text-paper/50">
          (Menu)
        </p>

        <ul className="mt-6 flex flex-col">
          {LINKS.map(({ href, label }, i) => {
            const isActive = isActiveRoute({ href, pathname });

            return (
              <li
                key={href}
                data-panel-item
                className="border-t border-line-inverse"
              >
                <Link
                  href={href}
                  onClick={() => onLink(href)}
                  aria-current={pathname === href ? "page" : undefined}
                  className="group flex items-baseline gap-5 py-3"
                >
                  <span className="label text-paper/50 w-6">0{i + 1}</span>
                  <span
                    className={cn(
                      "display text-[clamp(3.25rem,7vw,5.5rem)] transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:translate-x-3",
                      isActive && "italic",
                    )}
                  >
                    {label}
                  </span>
                </Link>
              </li>
            );
          })}

          <li data-panel-item className="border-y border-line-inverse">
            <button
              type="button"
              onClick={ui.openContact}
              className="group w-full flex items-baseline gap-5 py-3 text-left"
            >
              <span className="label text-paper/50 w-6">03</span>
              <span className="display text-[clamp(3.25rem,7vw,5.5rem)] transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:translate-x-3">
                Contact
              </span>
            </button>
          </li>
        </ul>

        {/* Latest work: small, with thumbnails */}
        <div data-panel-item className="mt-10">
          <p className="label text-paper/50">Latest</p>
          <ul className="mt-4 flex flex-col gap-3">
            {PROJECTS.slice(0, 3).map((project) => (
              <li key={project.slug}>
                <Link
                  href={`/projects/${project.slug}`}
                  onClick={() => onLink(`/projects/${project.slug}`)}
                  className="group flex items-center gap-4"
                >
                  <Picture
                    src={project.hero.src}
                    alt=""
                    sizes="64px"
                    // Dark placeholder: the menu is dark
                    className="w-12 h-14 shrink-0 [--picture-placeholder:var(--color-ink-soft)] [--picture-pulse:var(--color-ink)]"
                  />
                  <span className="text-[15px] leading-tight">
                    {project.title}
                    <span className="block label text-paper/50 mt-1.5">
                      {project.discipline} — {project.year}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-panel-item
          className="mt-auto pt-10 flex flex-wrap items-end justify-between gap-6"
        >
          <div className="flex flex-col gap-2">
            <a href={`mailto:${STUDIO.email}`} className="text-[15px]">
              {STUDIO.email}
            </a>
            <p className="label text-paper/50">
              Lagos <LocalTime timeZone="Africa/Lagos" />
            </p>
          </div>

          <ul className="flex gap-4">
            {STUDIO.socials.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="label"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* The pushed pages are inert: clicking them closes the menu */}
      {isOpen && (
        <button
          type="button"
          aria-hidden
          tabIndex={-1}
          onClick={ui.closeMenu}
          className="fixed inset-y-0 left-0 z-2 w-[calc(100vw-min(36rem,100vw))] cursor-default"
        />
      )}
    </>
  );
};
