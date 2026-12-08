// The placeholder: a cover over the image while it loads, fading away once
// it has loaded. Because it covers the image (instead of the image fading
// from transparent), the image is measured as soon as it's painted (LCP),
// and preloaded heroes fade in like every other image.
//
// Three looks: the site's tint (pulsing), a flat colour (pulsing), or a
// blurred preview of the image itself (still).

// Imports
import { cn } from "@/utils/cn";

export const Placeholder = ({
  fade,
  color,
  blur,
}: {
  fade: boolean;
  /** A flat colour instead of the site's tint. */
  color?: string;
  /** A tiny image (data URL), shown blurred instead of a tint. */
  blur?: string;
}) => (
  <div
    aria-hidden
    data-picture-placeholder={blur ? "blur" : color ? "color" : "tint"}
    style={
      blur
        ? { backgroundImage: `url("${blur}")` }
        : color
          ? { backgroundColor: color }
          : undefined
    }
    className={cn(
      "absolute inset-0 pointer-events-none",
      // Gone once loaded: faded, or at once with fade off
      "group-data-[phase=loaded]/picture:opacity-0",
      fade && "transition-opacity duration-(--picture-fade) ease-out",

      blur
        ? // Blurred, slightly enlarged so the blur's soft edge stays outside
          "bg-cover bg-center blur-xl scale-110"
        : [
            // Pulse, only while loading: to the site's pulse tint, or for a
            // colour of its own, a little lighter
            color
              ? "before:bg-white/20"
              : "bg-(--picture-placeholder) before:bg-(--picture-pulse)",
            "before:absolute before:inset-0 before:opacity-0",
            "before:hidden group-data-[phase=loading]/picture:before:block",
            "before:animate-[picture-pulse_1.6s_ease-in-out_infinite] motion-reduce:before:animate-none",
          ],
    )}
  />
);
