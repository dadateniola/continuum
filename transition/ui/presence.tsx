"use client";

// Types
import type { ReactNode } from "react";

// Imports
import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "../motion";

type PresenceProps = {
  /** Whether the content should be shown. */
  show: boolean;
  /**
   * The opening animation, from hidden to shown, for the content's root
   * element. Played forward to open and backward to close, so closing half
   * way through opening (or the reverse) never jumps. Default: a fade.
   *
   * Animate `opacity`, not `autoAlpha`: autoAlpha starts at
   * `visibility: hidden`, and hidden elements can't take focus, so moving
   * focus into the content on open would fail.
   */
  animation?: (element: HTMLElement) => gsap.core.Animation;
  children: ReactNode;
};

const fade = (element: HTMLElement) =>
  gsap.from(element, { opacity: 0, duration: 0.3, ease: "power1.out" });

/**
 * Keeps its content mounted until its closing animation has finished, so
 * modals, sheets and toasts animate out as well as in. Animates the
 * content's single root element. Under reduced motion it opens and closes
 * instantly.
 *
 * @example
 * <Presence
 *   show={isOpen}
 *   animation={(el) =>
 *     gsap.timeline()
 *       .from(el, { opacity: 0, duration: 0.3 })
 *       .from(el.querySelector("[data-panel]"), { y: 24, duration: 0.4 }, 0)
 *   }
 * >
 *   <div className="absolute inset-0">…</div>
 * </Presence>
 */
export const Presence = ({
  show,
  animation = fade,
  children,
}: PresenceProps) => {
  const [isMounted, setIsMounted] = useState(show);

  // Refs
  const wrapperRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<gsap.core.Animation | null>(null);

  // Reads the latest `animation` prop without rebuilding on every render
  const build = useEffectEvent((element: HTMLElement) => animation(element));

  // Mount as soon as it should show (unmounting waits for the animation,
  // except under reduced motion, where there's nothing to wait for)
  if (show && !isMounted) setIsMounted(true);
  if (!show && isMounted && prefersReducedMotion()) setIsMounted(false);

  // Build the animation once the content exists; undo it all when it unmounts
  useLayoutEffect(() => {
    const element = wrapperRef.current?.firstElementChild;
    if (!isMounted || !(element instanceof HTMLElement)) return;

    const context = gsap.context(() => {
      animRef.current = build(element).pause(0);
    });

    return () => {
      animRef.current = null;
      context.revert();
    };
  }, [isMounted]);

  // Play forward to open, backward to close; unmount once fully closed.
  // Reduced motion: open at once (closing at once happens during render).
  useLayoutEffect(() => {
    const anim = animRef.current;
    if (!anim) return;

    if (prefersReducedMotion()) {
      anim.progress(1);
      return;
    }

    if (show) {
      anim.eventCallback("onReverseComplete", null).play();
      return;
    }

    if (anim.progress() === 0) {
      setIsMounted(false);
      return;
    }

    anim
      .eventCallback("onReverseComplete", () => setIsMounted(false))
      .reverse();
  }, [show, isMounted]);

  if (!isMounted) return null;

  // display: contents: no box of its own, the content lays out as if direct
  return (
    <div ref={wrapperRef} style={{ display: "contents" }}>
      {children}
    </div>
  );
};
