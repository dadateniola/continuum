// Small pieces the presets share. Copy them into your own transitions freely.

// Types
import type { StageElements } from "../types";

/**
 * A layer the stage may not render. Presets use layers when they're there
 * (the default stage has `overlay` and `curtain`) and skip that part when
 * they're not, so they work with any stage.
 */
export const optionalLayer = (
  { layers }: Pick<StageElements, "layers">,
  name: string,
) => (layers as Partial<Record<string, HTMLElement>>)[name];

/**
 * Resting transform values. Spread into an exit's stage tween: a page cut
 * off mid-enter is put back in place as it leaves; a page that had fully
 * entered is already there, so nothing moves.
 */
export const settle = (overrides: gsap.TweenVars = {}): gsap.TweenVars => ({
  xPercent: 0,
  yPercent: 0,
  scale: 1,
  rotate: 0,
  ...overrides,
});

/** Timing for an `interrupt` finishing what a cut-off enter left half-done. */
export const tidy = { duration: 0.6, ease: "power2.out" };
