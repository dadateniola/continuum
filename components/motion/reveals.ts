"use client";

// Scroll reveals, declared in markup. One call per page sets up everything
// marked inside it:
//
//   data-reveal="image"    frame opens from the bottom, image settles from a zoom
//                          (Picture's `reveal` prop)
//   data-reveal="lines"    text rises line by line from behind a mask
//   data-reveal="words"    words light up one by one as you scroll through
//   data-reveal="fade"     fades and rises a little
//   data-reveal="stagger"  same, for each direct child in turn
//   data-reveal="rule"     a line draws itself from the left
//   data-parallax          the image drifts slower than the page
//                          (Picture's `parallax` prop)
//
// Above the fold belongs to the page's intro (useStageGSAP with `intro`), not here.
// A reveal already on screen when the page arrives waits for the page to be
// revealed (the same moment its intro starts), so it never plays unseen
// behind the transition. Reduced motion: nothing is hidden, nothing moves.

// Imports
import { useStage, useStageGSAP, prefersReducedMotion } from "@/transition";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";

/** A shared element landed here: the flight was its reveal. */
const hasArrived = (element: Element) =>
  element.matches("[data-shared-arrival]") ||
  element.querySelector("[data-shared-arrival]") !== null;

/** Scale images with parallax keep, so drifting never shows an edge. */
const PARALLAX_SCALE = 1.14;

/** Trigger settings for a one-off reveal: plays once, once the page is revealed. */
const once = (
  trigger: Element,
  start: string,
  play: () => void,
  onReveal: (callback: () => void) => () => void,
): ScrollTrigger.Vars => ({
  trigger,
  start,
  once: true,
  toggleActions: "none none none none",
  // Deferred a microtask: a trigger already passed (a page restored by Back)
  // fires onEnter while its tween is still being created, before `play` can
  // reach it.
  onEnter: () => {
    queueMicrotask(() => onReveal(play));
  },
});

export const useReveals = () => {
  const { onReveal } = useStage();

  useStageGSAP(({ q, st }) => {
    if (prefersReducedMotion()) return;

    // Parallax first: reveals below settle to its scale
    q("[data-parallax]").forEach((frame) => {
      const image = frame.querySelector("img");
      if (!image) return;

      gsap.set(image, { scale: PARALLAX_SCALE });
      gsap.fromTo(
        image,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });

    q('[data-reveal="image"]').forEach((frame) => {
      const image = frame.querySelector("img");
      const rest = frame.hasAttribute("data-parallax") ? PARALLAX_SCALE : 1;

      const reveal = gsap
        .timeline({ paused: true })
        .fromTo(
          frame,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.4,
            ease: "expo.inOut",
          },
        )
        .fromTo(
          image,
          { scale: rest + 0.2 },
          { scale: rest, duration: 1.8, ease: "expo.out" },
          0.15,
        );

      ScrollTrigger.create(
        once(
          frame,
          "top 92%",
          () => (hasArrived(frame) ? reveal.progress(1) : reveal.play()),
          onReveal,
        ),
      );
    });

    q('[data-reveal="lines"]').forEach((element) => {
      SplitText.create(element, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        // Re-split when fonts load or the width changes; the reveal is
        // rebuilt for the new lines (a finished one just plays again, fast)
        onSplit: (self) => {
          const tween: gsap.core.Tween = gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.2,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: st(
              once(element, "top 90%", () => tween.play(), onReveal),
            ),
          });
          return tween;
        },
      });
    });

    q('[data-reveal="words"]').forEach((element) => {
      SplitText.create(element, {
        type: "words",
        autoSplit: true,
        onSplit: (self) =>
          gsap.fromTo(
            self.words,
            { opacity: 0.14 },
            {
              opacity: 1,
              stagger: 0.1,
              ease: "none",
              scrollTrigger: st({
                trigger: element,
                start: "top 80%",
                end: "bottom 45%",
                scrub: true,
              }),
            },
          ),
      });
    });

    q('[data-reveal="fade"]').forEach((element) => {
      const tween: gsap.core.Tween = gsap.from(element, {
        y: 32,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: once(element, "top 92%", () => tween.play(), onReveal),
      });
    });

    q('[data-reveal="stagger"]').forEach((element) => {
      const tween: gsap.core.Tween = gsap.from(element.children, {
        y: 32,
        opacity: 0,
        duration: 1.2,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: once(element, "top 92%", () => tween.play(), onReveal),
      });
    });

    q('[data-reveal="rule"]').forEach((element) => {
      const tween: gsap.core.Tween = gsap.from(element, {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.4,
        ease: "expo.inOut",
        scrollTrigger: once(element, "top 95%", () => tween.play(), onReveal),
      });
    });
  });
};
