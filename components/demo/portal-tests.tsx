"use client";

// Test UI for the per-stage portal: things a page owns that sit above its
// content and move with it. Temporary: goes when the demo is stripped back.

// Imports
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { useId, useRef, useState } from "react";
import { Presence, StagePortal, useStageModal } from "@/transition";

/**
 * Lightbox: modal over the page's content, under its overlay layer. Has a
 * link inside, so leaving while it's open can be tested: it goes with the
 * page.
 */
export const LightboxTest = ({
  slug,
  title,
  tone,
}: {
  slug: string;
  title: string;
  tone: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();

  // Refs
  const dialogRef = useRef<HTMLDivElement>(null);

  // Locks the page, traps focus, Escape closes, focus returns after
  useStageModal(isOpen, { ref: dialogRef, onClose: () => setIsOpen(false) });

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="atelier-label border border-current rounded-full px-5 py-3"
      >
        Preview {title}
      </button>

      <StagePortal>
        <Presence
          show={isOpen}
          animation={(element) =>
            gsap
              .timeline({ defaults: { duration: 0.4, ease: "power3.out" } })
              .from(element, { opacity: 0, duration: 0.3 })
              .from(
                element.querySelector("[data-panel]"),
                { y: 32, scale: 0.97 },
                0,
              )
          }
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(event) => {
              if (event.target === event.currentTarget) setIsOpen(false);
            }}
            className="absolute inset-0 p-6 custom-flex-center bg-black/70"
          >
            <div
              data-panel
              className="w-full max-w-xl bg-atelier-paper text-atelier-ink"
            >
              <div className="aspect-4/3" style={{ backgroundColor: tone }} />
              <div className="p-6 flex flex-wrap items-center justify-between gap-4">
                <h2 id={titleId} className="text-2xl tracking-[-0.02em]">
                  {title}
                </h2>
                <div className="flex items-center gap-6">
                  <Link
                    href={`/atelier/work/${slug}`}
                    className="underline underline-offset-4"
                  >
                    Open case study →
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="atelier-label"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Presence>
      </StagePortal>
    </>
  );
};

/** A floating button the page owns: stays put while the content scrolls. */
export const FloatingButtonTest = () => (
  <StagePortal>
    <Link
      href="/reserve/collection"
      className="absolute right-6 bottom-6 px-5 py-3 bg-reserve-forest text-reserve-cream reserve-caps"
    >
      Plan your stay →
    </Link>
  </StagePortal>
);

/** Sheet: slides in from the right over a dimmed page. Link inside. */
export const SheetTest = () => {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();

  // Refs
  const dialogRef = useRef<HTMLDivElement>(null);

  // Locks the page, traps focus, Escape closes, focus returns after
  useStageModal(isOpen, { ref: dialogRef, onClose: () => setIsOpen(false) });

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="glass-label bg-glass-ink text-glass-stone px-5 py-3"
      >
        ↳ Request a callback
      </button>

      <StagePortal>
        <Presence
          show={isOpen}
          animation={(element) =>
            gsap
              .timeline({ defaults: { duration: 0.5, ease: "expo.out" } })
              .from(element, { opacity: 0, duration: 0.3, ease: "none" })
              .from(element.querySelector("[data-panel]"), { xPercent: 100 }, 0)
          }
        >
          <div
            onClick={(event) => {
              if (event.target === event.currentTarget) setIsOpen(false);
            }}
            className="absolute inset-0 flex justify-end bg-black/50"
          >
            <div
              ref={dialogRef}
              data-panel
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="h-full w-full max-w-md p-8 flex flex-col gap-6 text-left bg-glass-stone text-glass-ink"
            >
              <div className="flex items-center justify-between">
                <h2 id={titleId} className="text-3xl tracking-[-0.03em]">
                  Request a callback
                </h2>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="glass-label"
                >
                  Close
                </button>
              </div>
              <p className="text-base leading-normal">
                [Placeholder form] Leave a number and we&apos;ll call within a
                working day.
              </p>
              <Link
                href="/glasshouse/collection"
                className="underline underline-offset-4"
              >
                See the collection first
              </Link>
            </div>
          </div>
        </Presence>
      </StagePortal>
    </>
  );
};
