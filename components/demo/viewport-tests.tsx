"use client";

// Test UI for the viewport: things outside the pages that move every page at
// once, with and without taking over navigation. Temporary: goes when the
// demo is stripped back.

// Types
import type { PageTransition } from "@/transition";

// Imports
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  useViewport,
  useViewportModal,
  useNavigationStart,
  useNavigationTakeover,
  prefersReducedMotion,
} from "@/transition";

const LINKS = [
  { href: "/", label: "Index" },
  { href: "/atelier", label: "Atelier" },
  { href: "/atelier/work", label: "Atelier · Work" },
  { href: "/reserve", label: "Reserve" },
  { href: "/glasshouse", label: "Glasshouse" },
];

/** Duration, or 0 under reduced motion. */
const d = (seconds: number) => (prefersReducedMotion() ? 0 : seconds);

const CLOSED = "inset(0% 0% 100% 0%)";
const OPEN = "inset(0% 0% 0% 0%)";

/**
 * Exo Ape-style menu. Opening: the panel clips down over the screen while the
 * viewport (every page) drops, tilts and grows. Clicking a link takes the
 * navigation over: the panel clips away and the viewport comes back to rest,
 * revealing the new page. No page animates itself.
 */
const MenuTest = ({
  isOpen,
  setIsOpen,
  controls,
}: {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  controls: HTMLElement | null;
}) => {
  const viewport = useViewport();

  // Refs
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const reset = () => {
    const { element, layers } = viewport.get();
    gsap.set([element, layers.dim, panelRef.current, contentRef.current], {
      clearProps: "all",
    });
  };

  const open = () => {
    const { element, layers } = viewport.get();
    const half = window.innerHeight / 2;

    timelineRef.current?.kill();
    timelineRef.current = gsap
      .timeline({ defaults: { duration: d(1.1), ease: "expo.inOut" } })
      .set(panelRef.current, { autoAlpha: 1, clipPath: CLOSED })
      .to(panelRef.current, { clipPath: OPEN }, 0)
      .from(contentRef.current, { y: -half, rotate: -7, scale: 1.3 }, 0)
      .to(element, { y: half, rotate: 7, scale: 1.3 }, 0)
      .to(layers.dim ?? [], { opacity: 0.4 }, 0);
    setIsOpen(true);
  };

  const close = () => {
    const timeline = timelineRef.current;
    setIsOpen(false);
    if (!timeline) return reset();
    timeline.eventCallback("onReverseComplete", reset).reverse();
  };

  // Closes the panel and brings the pages back to rest, then clears it all
  const settle = (
    viewportEl: HTMLElement,
    dim: HTMLElement | undefined,
    duration: number,
  ) => {
    const half = window.innerHeight / 2;

    return gsap
      .timeline({
        defaults: { duration, ease: "expo.inOut" },
        onComplete: reset,
      })
      .to(panelRef.current, { clipPath: CLOSED }, 0)
      .to(contentRef.current, { y: -half, rotate: -7, scale: 1.3 }, 0)
      .to(viewportEl, { y: 0, rotate: 0, scale: 1 }, 0)
      .to(dim ?? [], { opacity: 0 }, 0);
  };

  // While open, navigations are ours: close the panel over the new page
  const takeover: PageTransition = {
    enter: (els, ctx) =>
      settle(
        els.viewport.element,
        els.viewport.layers.dim,
        ctx.reducedMotion ? 0 : 1.1,
      ),
    // The new page is on top and opaque: the old one just waits to go
    exit: () => gsap.timeline(),
    // Cut off by another navigation before the menu finished closing: the
    // engine kills the enter, so finish closing quickly instead
    interrupt: (els, ctx) =>
      settle(
        els.viewport.element,
        els.viewport.layers.dim,
        ctx.reducedMotion ? 0 : 0.4,
      ),
  };
  useNavigationTakeover(isOpen, takeover, "menu");

  // A navigation we took over: drop our own open/close animation (the
  // takeover carries on from wherever it is) and mark the menu closed
  useNavigationStart((navigation) => {
    if (navigation.transition !== "menu") return;
    timelineRef.current?.kill();
    timelineRef.current = null;
    setIsOpen(false);
  });

  useViewportModal(isOpen, { ref: panelRef, onClose: close });

  return (
    <>
      {controls &&
        createPortal(
          <MenuToggle isOpen={isOpen} onToggle={isOpen ? close : open} />,
          controls,
        )}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="fixed inset-0 z-2 invisible overflow-hidden"
      >
        <div
          ref={contentRef}
          className="absolute inset-0 p-10 flex flex-col justify-end gap-2 bg-atelier-ink text-atelier-paper"
        >
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-6xl tracking-[-0.04em] hover:opacity-60"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
};

/**
 * A sheet under the pages: opening slides the viewport left to reveal it and
 * dims the pages. Two modes for navigating from inside it:
 * - "push": no takeover. The sheet slides the pages back into place while
 *   the route's own transition runs inside the viewport.
 * - "takeover": the sheet owns the navigation and forces a fade: the new
 *   page fades in while the pages slide back.
 */
const SheetTest = ({
  mode,
  isOpen,
  setIsOpen,
  controls,
}: {
  mode: "push" | "takeover";
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  controls: HTMLElement | null;
}) => {
  const viewport = useViewport();

  // Refs
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const reset = () => {
    const { element, layers } = viewport.get();
    gsap.set([element, layers.dim, sheetRef.current, contentRef.current], {
      clearProps: "all",
    });
  };

  const open = () => {
    const { element, layers } = viewport.get();
    const width = sheetRef.current?.offsetWidth ?? 0;

    timelineRef.current?.kill();
    timelineRef.current = gsap
      .timeline({ defaults: { duration: d(0.9), ease: "expo.inOut" } })
      .set(sheetRef.current, { autoAlpha: 1 })
      .to(element, { x: -width }, 0)
      .to(layers.dim ?? [], { opacity: 0.45 }, 0)
      .from(contentRef.current, { x: width * 0.3, opacity: 0 }, 0);
    setIsOpen(true);
  };

  const close = () => {
    const timeline = timelineRef.current;
    setIsOpen(false);
    if (!timeline) return reset();
    timeline.eventCallback("onReverseComplete", reset).reverse();
  };

  // "push": on any navigation, slide the pages back; their own transition
  // runs inside the moving viewport
  useNavigationStart((navigation) => {
    if (mode !== "push" || !isOpen || navigation.isTakeover) return;
    close();
  });

  // "takeover": the navigation is ours, and it's a fade
  const takeover: PageTransition = {
    enter: (els, ctx) => {
      const duration = ctx.reducedMotion ? 0 : 0.9;
      const width = sheetRef.current?.offsetWidth ?? 0;

      return gsap
        .timeline({
          defaults: { duration, ease: "expo.inOut" },
          onComplete: () => {
            reset();
            gsap.set(els.stage, { clearProps: "opacity" });
          },
        })
        .fromTo(
          els.stage,
          { opacity: 0 },
          { opacity: 1, ease: "power1.out" },
          0,
        )
        .to(els.viewport.element, { x: 0 }, 0)
        .to(els.viewport.layers.dim ?? [], { opacity: 0 }, 0)
        .to(contentRef.current, { x: width * 0.3, opacity: 0 }, 0);
    },
    exit: () => gsap.timeline(),
    // Cut off by another navigation: slide everything back quickly. The
    // page's half-done fade is finished too, and its opacity cleared.
    interrupt: (els, ctx) => {
      const width = sheetRef.current?.offsetWidth ?? 0;

      return gsap
        .timeline({
          defaults: {
            duration: ctx.reducedMotion ? 0 : 0.4,
            ease: "power2.out",
          },
          onComplete: () => {
            reset();
            gsap.set(els.stage, { clearProps: "opacity" });
          },
        })
        .to(els.stage, { opacity: 1 }, 0)
        .to(els.viewport.element, { x: 0 }, 0)
        .to(els.viewport.layers.dim ?? [], { opacity: 0 }, 0)
        .to(contentRef.current, { x: width * 0.3, opacity: 0 }, 0);
    },
  };
  useNavigationTakeover(mode === "takeover" && isOpen, takeover, "sheetFade");

  useNavigationStart((navigation) => {
    if (navigation.transition !== "sheetFade" || mode !== "takeover") return;
    timelineRef.current?.kill();
    timelineRef.current = null;
    setIsOpen(false);
  });

  useViewportModal(isOpen, { ref: sheetRef, onClose: close });

  return (
    <>
      {controls &&
        createPortal(
          <button
            type="button"
            onClick={isOpen ? close : open}
            aria-expanded={isOpen}
            className="px-4 py-2 bg-white text-black rounded-full"
          >
            Sheet · {mode}
          </button>,
          controls,
        )}
      {/* z-0: under the viewport, revealed as the pages slide left */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Sheet (${mode})`}
        className="fixed inset-y-0 right-0 z-0 w-[min(28rem,85vw)] invisible bg-glass-stone text-glass-ink"
      >
        <div ref={contentRef} className="h-full p-10 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <p className="glass-label">
              {mode === "push"
                ? "Push (no takeover)"
                : "Takeover (forced fade)"}
            </p>
            <button type="button" onClick={close} className="glass-label">
              Close
            </button>
          </div>
          <nav className="mt-auto flex flex-col gap-3">
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-3xl tracking-[-0.03em] hover:opacity-60"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
};

const MenuToggle = ({
  isOpen,
  onToggle,
}: {
  isOpen: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    onClick={onToggle}
    aria-expanded={isOpen}
    className="px-4 py-2 bg-white text-black rounded-full"
  >
    {isOpen ? "Close menu" : "Menu"}
  </button>
);

/**
 * The three test pieces. Their panels sit at app-shell level (the sheet
 * under the viewport, the menu above it); their buttons go in one group,
 * bottom right, above everything.
 */
export const ViewportTests = () => {
  const [open, setOpen] = useState<"menu" | "push" | "takeover" | null>(null);
  const [controls, setControls] = useState<HTMLDivElement | null>(null);

  const setter = (which: "menu" | "push" | "takeover") => (value: boolean) =>
    setOpen((current) => (value ? which : current === which ? null : current));

  return (
    <>
      <MenuTest
        isOpen={open === "menu"}
        setIsOpen={setter("menu")}
        controls={controls}
      />
      <SheetTest
        mode="push"
        isOpen={open === "push"}
        setIsOpen={setter("push")}
        controls={controls}
      />
      <SheetTest
        mode="takeover"
        isOpen={open === "takeover"}
        setIsOpen={setter("takeover")}
        controls={controls}
      />
      <div
        ref={setControls}
        className="fixed right-4 bottom-4 z-6 flex gap-2 text-xs font-mono uppercase"
      />
    </>
  );
};
