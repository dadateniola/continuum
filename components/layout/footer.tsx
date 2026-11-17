"use client";

import Link from "next/link";

// Imports
import { useStageScroll } from "@/transition";
import { ui } from "@/components/shell/ui-store";
import { STUDIO } from "@/components/pages/data";
import { LocalTime } from "@/components/ui/local-time";

/** The end of every page: an invitation (opens contact), then the details. */
export const Footer = () => {
  const { scrollTo } = useStageScroll();

  return (
    <footer className="gutter bg-ink text-paper pt-28 md:pt-40 pb-6 md:pb-8">
      <p className="label text-paper/50">(Get in touch)</p>

      <h2
        data-reveal="lines"
        className="display mt-8 text-[clamp(3.5rem,10vw,10.5rem)]"
      >
        Have a story <em>worth keeping still?</em>
      </h2>

      <button
        type="button"
        onClick={ui.openContact}
        data-reveal="fade"
        className="group mt-12 inline-flex items-center gap-4 rounded-full border border-line-inverse pl-6 pr-2 py-2 hover:bg-paper hover:text-ink transition-colors duration-500"
      >
        <span className="label">Start a conversation</span>
        <span className="grid place-items-center size-10 rounded-full bg-paper text-ink group-hover:bg-ink group-hover:text-paper transition-colors duration-500">
          ↑
        </span>
      </button>

      <div data-reveal="rule" className="mt-28 md:mt-40 h-px bg-line-inverse" />

      <div className="grid-12 pt-6 gap-y-6 label text-paper/60">
        <a
          href={`mailto:${STUDIO.email}`}
          className="col-span-12 md:col-span-4 text-paper"
        >
          {STUDIO.email}
        </a>
        <p className="col-span-6 md:col-span-3">
          Lagos <LocalTime timeZone="Africa/Lagos" />
        </p>
        <ul className="col-span-6 md:col-span-3 flex gap-4">
          {STUDIO.socials.map(({ label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noreferrer">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="col-span-12 md:col-span-2 flex md:justify-end gap-6">
          <Link href="/projects">Projects</Link>
          <button type="button" onClick={() => scrollTo(0)}>
            Top ↑
          </button>
        </div>
      </div>

      <p
        className="display mt-16 text-[22vw] leading-[0.75] tracking-[-0.04em] text-paper/[0.07] select-none"
        aria-hidden
      >
        {STUDIO.name}
      </p>
    </footer>
  );
};
