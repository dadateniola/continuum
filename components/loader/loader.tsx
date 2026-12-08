"use client";

// Imports
import { gsap } from "@/lib/gsap";
import { STUDIO } from "@/components/pages/data";
import { useLoader } from "@/recipes/loader/use-loader";

/** Below its mask until the timeline brings it up. */
const HIDDEN = { transform: "translateY(110%)" };

/**
 * First load only: an ink cover over the server-rendered page, a count to
 * 100, then it lifts away. Built on the loader recipe (recipes/loader): it
 * holds the first page's intro and releases it as the cover starts lifting,
 * so the page animates in as it's uncovered.
 */
export const Loader = () => {
  const { rootRef, isDone } = useLoader(({ root, q, release }) => {
    const count = { value: 0 };
    const counter = q("[data-count]")[0];

    return (
      gsap
        .timeline()
        // Lines start below their masks (inline, so the server HTML does too)
        .to(q("[data-line]"), {
          y: 0,
          duration: 1,
          stagger: 0.06,
          ease: "expo.out",
        })
        .to(
          count,
          {
            value: 100,
            duration: 1.6,
            ease: "power2.inOut",
            onUpdate: () => {
              counter.textContent = String(Math.round(count.value)).padStart(
                3,
                "0",
              );
            },
          },
          0.1,
        )
        .fromTo(
          q("[data-progress]"),
          { scaleX: 0 },
          { scaleX: 1, duration: 1.6, ease: "power2.inOut" },
          0.1,
        )
        .to(q("[data-line]"), {
          yPercent: -110,
          duration: 0.6,
          stagger: 0.03,
          ease: "expo.in",
        })
        // Uncovering: the page's intro starts now
        .add(release, "-=0.1")
        .to(root, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 1.2,
          ease: "expo.inOut",
        })
    );
  });

  if (isDone) return null;

  return (
    <div
      ref={rootRef}
      data-loader
      aria-hidden
      className="gutter fixed inset-0 z-5 bg-ink text-paper flex flex-col justify-between pt-6 pb-6 md:pb-8"
    >
      <div className="flex justify-between">
        <span className="block overflow-hidden">
          <span data-line style={HIDDEN} className="label block">
            {STUDIO.name}
          </span>
        </span>
        <span className="block overflow-hidden">
          <span data-line style={HIDDEN} className="label block">
            {STUDIO.tagline}
          </span>
        </span>
      </div>

      <div>
        <div className="flex items-end justify-between">
          <span className="block overflow-hidden pb-[0.1em]">
            <span
              data-line
              style={HIDDEN}
              className="display block text-[clamp(4rem,14vw,14rem)] italic"
            >
              Light,
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.1em]">
            <span
              data-line
              data-count
              style={HIDDEN}
              className="display block text-[clamp(4rem,14vw,14rem)] tabular-nums"
            >
              000
            </span>
          </span>
        </div>
        <div className="mt-4 h-px bg-line-inverse">
          <div
            data-progress
            className="h-full bg-paper origin-left"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </div>
  );
};
