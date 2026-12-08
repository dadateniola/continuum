"use client";

// A preview that follows the pointer over a list (a project index).
//
// - Entering the list: the preview jumps to the pointer, then scales in.
// - Moving: it follows the pointer, trailing slightly (gsap.quickTo).
// - Another item: its preview swaps in, in place.
// - Leaving the list: it keeps following the pointer while it scales out.
// - Keyboard focus on an item: it appears beside that item.
// - Mouse and pen only: a tap on a touch screen just follows the link.
//
// The preview renders in the page's portal slot (StagePortal): above the
// page's content, inside the page, so it leaves with the page.
//
//   const { active, previewRef, listProps, itemProps } = useHoverPreview<Project>();
//
//   <ul {...listProps}>
//     {projects.map((p) => <li key={p.slug}><Link {...itemProps(p)} …/></li>)}
//   </ul>
//   <HoverPreview ref={previewRef} className="w-64 -ml-32 -mt-40">
//     {active && <Picture key={active.slug} src={active.cover} … />}
//   </HoverPreview>

// Imports
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { gsap } from "@/lib/gsap";
import { StagePortal, prefersReducedMotion } from "@/transition";

type Point = { x: number; y: number };

/** A pointer that hovers (not a finger). */
const isHover = (event: React.PointerEvent | PointerEvent) =>
  event.pointerType === "mouse" || event.pointerType === "pen";

/**
 * State and handlers for a pointer-following preview. `T` is whatever an
 * item is (a project). `active` is the item to render in the preview: the
 * one hovered, kept while the preview scales out so it doesn't vanish
 * first.
 */
export const useHoverPreview = <T,>({
  lag = 0.6,
}: {
  /** How far behind the pointer it trails, in seconds. */
  lag?: number;
} = {}) => {
  const [active, setActive] = useState<T | null>(null);
  // The preview element. State as well as a ref: it renders in the page's
  // portal slot, which exists a render after the page, so the follower is
  // set up when the element arrives, not on mount.
  const [preview, setPreview] = useState<HTMLDivElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const attachPreview = useCallback((element: HTMLDivElement | null) => {
    previewRef.current = element;
    setPreview(element);
  }, []);
  /** The pointer, in screen coordinates (null until it first moves). */
  const pointerRef = useRef<Point | null>(null);
  /** Shown, or showing (false while hidden or scaling out). */
  const isShownRef = useRef(false);
  const moveRef = useRef<{
    x: gsap.QuickToFunc;
    y: gsap.QuickToFunc;
  } | null>(null);

  /** A screen point in the slot's coordinates (the slot fills the page). */
  const toSlot = ({ x, y }: Point) => {
    const slot = previewRef.current?.offsetParent ?? document.body;
    const box = slot.getBoundingClientRect();
    return { x: x - box.left, y: y - box.top };
  };

  /** Moves the preview to `point`: trailing, or at once (`jump`). */
  const moveTo = (point: Point, jump = false) => {
    const move = moveRef.current;
    if (!move) return;
    const { x, y } = toSlot(point);
    // quickTo's second argument is the start: start = end jumps
    move.x(x, jump ? x : undefined);
    move.y(y, jump ? y : undefined);
  };

  const show = (at: Point) => {
    const preview = previewRef.current;
    if (!preview) return;
    // Already showing: just keep following. Else jump there first.
    if (!isShownRef.current) moveTo(at, true);
    isShownRef.current = true;
    gsap.to(preview, {
      scale: 1,
      autoAlpha: 1,
      duration: prefersReducedMotion() ? 0 : 0.5,
      ease: "expo.out",
      overwrite: "auto",
    });
  };

  const hide = () => {
    const preview = previewRef.current;
    if (!preview || !isShownRef.current) return;
    isShownRef.current = false;
    gsap.to(preview, {
      scale: 0,
      autoAlpha: 0,
      duration: prefersReducedMotion() ? 0 : 0.4,
      ease: "power3.in",
      overwrite: "auto",
    });
  };

  // Follow the pointer anywhere (so it keeps following while scaling out),
  // with one retargeted tween per axis
  useLayoutEffect(() => {
    if (!preview) return;

    const duration = prefersReducedMotion() ? 0.01 : lag;
    moveRef.current = {
      x: gsap.quickTo(preview, "x", { duration, ease: "power3" }),
      y: gsap.quickTo(preview, "y", { duration, ease: "power3" }),
    };

    const onMove = (event: PointerEvent) => {
      if (!isHover(event)) return;
      pointerRef.current = { x: event.clientX, y: event.clientY };
      moveTo(pointerRef.current);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onMove);
      gsap.killTweensOf(preview);
      moveRef.current = null;
    };
    // moveTo reads refs only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, lag]);

  return {
    /** The item to render in the preview, or null before the first hover. */
    active,
    /** For <HoverPreview ref={previewRef}>. */
    previewRef: attachPreview,
    /** Spread on the list: leaving it hides the preview. */
    listProps: {
      onPointerLeave: (event: React.PointerEvent) => {
        if (isHover(event)) hide();
      },
    },
    /** Spread on each item (its link): hover or focus shows its preview. */
    itemProps: (item: T) => ({
      onPointerEnter: (event: React.PointerEvent) => {
        if (!isHover(event)) return;
        setActive(item);
        // Where the pointer is (it can arrive without moving: a scroll
        // slides an item under it)
        show({ x: event.clientX, y: event.clientY });
      },
      onFocus: (event: React.FocusEvent<HTMLElement>) => {
        // Pointer focus is handled by pointer enter
        if (!event.currentTarget.matches(":focus-visible")) return;
        setActive(item);
        // Beside the item: its right end, a third of the way across
        const box = event.currentTarget.getBoundingClientRect();
        show({ x: box.left + box.width * 0.66, y: box.top + box.height / 2 });
      },
      onBlur: () => hide(),
    }),
  };
};

/**
 * Where the preview renders: the page's portal slot, hidden and scaled to 0
 * until something is previewed, never catching the pointer. Size it, and
 * offset it from the pointer, with className.
 */
export const HoverPreview = ({
  ref,
  className,
  children,
}: {
  ref: React.Ref<HTMLDivElement>;
  className?: string;
  children: React.ReactNode;
}) => (
  <StagePortal>
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "absolute left-0 top-0 pointer-events-none! invisible",
        className,
      )}
      style={{ transform: "scale(0)" }}
    >
      {children}
    </div>
  </StagePortal>
);
