"use client";

import { useRef } from "react";

// Imports
import { STUDIO } from "@/components/pages/data";
import { LocalTime } from "@/components/ui/local-time";
import { ui, useUi } from "@/components/shell/ui-store";
import { usePushPanel } from "@/recipes/push-panel/push-panel";

/**
 * Contact, from under: the sheet waits at the bottom, under the pages, and
 * opening it lifts every page (the viewport) to uncover it. Opened from the
 * navbar, the menu, or any page (`ui.openContact()`).
 */
export const Contact = () => {
  const { contact: isOpen } = useUi();
  const panelRef = useRef<HTMLDivElement>(null);

  usePushPanel({
    isOpen,
    axis: "y",
    panelRef,
    onClose: ui.closeContact,
    dim: 0.5,
  });

  return (
    <>
      <div
        ref={panelRef}
        id="contact-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-title"
        inert={!isOpen}
        className="gutter fixed inset-x-0 bottom-0 z-0 h-[min(44rem,82svh)] invisible bg-ink text-paper pt-8 pb-6 md:pb-8 flex flex-col overflow-y-auto"
      >
        <div data-panel-item className="flex items-start justify-between">
          <p className="label text-paper/50">(Contact)</p>
          <button type="button" onClick={ui.closeContact} className="label">
            Close
          </button>
        </div>

        <h2
          id="contact-title"
          data-panel-item
          className="display mt-8 md:mt-10 text-[clamp(3.25rem,9vw,9.5rem)]"
        >
          Let&rsquo;s make
          <br />
          <em>something quiet.</em>
        </h2>

        <div className="grid-12 mt-auto pt-12 gap-y-10">
          <div data-panel-item className="col-span-12 md:col-span-6">
            <p className="label text-paper/50">New work</p>
            <a
              href={`mailto:${STUDIO.email}`}
              className="display mt-3 block text-[clamp(1.75rem,3.4vw,3rem)] underline decoration-1 underline-offset-[0.18em] decoration-paper/30 hover:decoration-paper transition-colors"
            >
              {STUDIO.email}
            </a>
            <a
              href={`tel:${STUDIO.phone.replace(/\s/g, "")}`}
              className="mt-3 block text-[15px] text-paper/70"
            >
              {STUDIO.phone}
            </a>
          </div>

          <div data-panel-item className="col-span-6 md:col-span-3">
            <p className="label text-paper/50">Studio</p>
            <p className="mt-3 text-[15px] leading-relaxed">
              {STUDIO.address.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
              <span className="block text-paper/50">
                Mon–Fri · <LocalTime timeZone="Africa/Lagos" /> WAT
              </span>
            </p>
          </div>

          <div data-panel-item className="col-span-6 md:col-span-3">
            <p className="label text-paper/50">Elsewhere</p>
            <ul className="mt-3 text-[15px] leading-relaxed">
              {STUDIO.socials.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noreferrer">
                    {label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* The lifted pages are inert: clicking them closes contact */}
      {isOpen && (
        <button
          type="button"
          aria-hidden
          tabIndex={-1}
          onClick={ui.closeContact}
          className="fixed inset-x-0 top-0 z-2 h-[calc(100svh-min(44rem,82svh))] cursor-default"
        />
      )}
    </>
  );
};
