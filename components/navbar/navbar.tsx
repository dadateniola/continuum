"use client";

import Link from "next/link";

// Imports
import { cn } from "@/utils/cn";
import { STUDIO } from "@/components/pages/data";
import { ui, useUi } from "@/components/shell/ui-store";

/**
 * Collapsed by default: the wordmark, and two buttons. "Menu" pushes every
 * page aside to show the menu underneath (components/navbar/menu.tsx);
 * "Contact" lifts them to show the contact sheet. Fixed above the pages
 * (outside the stages), so it never transitions; mix-blend-difference keeps
 * it readable on paper, ink and photographs alike.
 */
const Navbar = ({ className }: { className?: string }) => {
  const { menu, contact } = useUi();

  return (
    <header
      className={cn(
        "gutter fixed top-0 inset-x-0 pt-5 md:pt-6 flex items-start justify-between text-white mix-blend-difference pointer-events-none *:pointer-events-auto",
        className,
      )}
    >
      <Link
        href="/"
        className="display text-[1.75rem] leading-none"
        onClick={() => ui.closeMenu()}
      >
        {STUDIO.name}
      </Link>

      <p className="label hidden md:block pt-1.5">{STUDIO.tagline}</p>

      <nav aria-label="Main" className="flex items-center gap-6 pt-1">
        <button
          type="button"
          onClick={() => (contact ? ui.closeContact() : ui.openContact())}
          aria-expanded={contact}
          aria-controls="contact-sheet"
          className="label hidden sm:block"
        >
          <SwapLabel isSwapped={contact} label="Contact" swapped="Close" />
        </button>

        <button
          type="button"
          onClick={() => ui.toggleMenu()}
          aria-expanded={menu}
          aria-controls="site-menu"
          className="label flex items-center gap-2.5"
        >
          <SwapLabel isSwapped={menu} label="Menu" swapped="Close" />
          {/* Two lines that cross into an x */}
          <span aria-hidden className="relative block w-4 h-2">
            <span
              className={cn(
                "absolute left-0 w-full h-px bg-current transition-transform duration-500 ease-[cubic-bezier(.7,0,.3,1)]",
                menu ? "top-1 rotate-45" : "top-0",
              )}
            />
            <span
              className={cn(
                "absolute left-0 w-full h-px bg-current transition-transform duration-500 ease-[cubic-bezier(.7,0,.3,1)]",
                menu ? "top-1 -rotate-45" : "top-2",
              )}
            />
          </span>
        </button>
      </nav>
    </header>
  );
};

/**
 * A label that rolls up to another one (Menu → Close). Both share one grid
 * cell, so the box fits the longer of the two.
 */
const SwapLabel = ({
  isSwapped,
  label,
  swapped,
}: {
  isSwapped: boolean;
  label: string;
  swapped: string;
}) => (
  <span className="grid overflow-hidden *:[grid-area:1/1]">
    <span
      aria-hidden
      className={cn(
        "block transition-transform duration-500 ease-[cubic-bezier(.7,0,.3,1)]",
        isSwapped && "-translate-y-full",
      )}
    >
      {label}
    </span>
    <span
      aria-hidden
      className={cn(
        "block transition-transform duration-500 ease-[cubic-bezier(.7,0,.3,1)]",
        !isSwapped && "translate-y-full",
      )}
    >
      {swapped}
    </span>
    {/* Screen readers hear the current one only */}
    <span className="sr-only">
      {isSwapped ? `${swapped} ${label.toLowerCase()}` : label}
    </span>
  </span>
);

export default Navbar;
