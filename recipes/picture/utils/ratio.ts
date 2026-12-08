// The frame's aspect ratio, from any of the forms `ratio` accepts.

// Types
import type { ImageSource, PictureRatio } from "../types";

/** A PictureRatio as a CSS aspect-ratio value (CSS reads "w / h" itself). */
export const toAspectRatio = (
  ratio: PictureRatio | undefined,
  src: ImageSource | undefined,
): string | undefined => {
  if (ratio === undefined) return undefined;

  if (ratio === "intrinsic") {
    if (src && typeof src !== "string") return `${src.width} / ${src.height}`;

    // No size to read: a square, so the frame never collapses to no height
    if (src && process.env.NODE_ENV !== "production") {
      console.warn(
        `Picture: ratio="intrinsic" needs a static import, or pass { width, height } (${src})`,
      );
    }
    return "1 / 1";
  }

  if (typeof ratio === "number") return String(ratio);
  if (typeof ratio === "string") return ratio;

  // Missing or zero sizes: leave it to className
  if (!ratio.width || !ratio.height) return undefined;
  return `${ratio.width} / ${ratio.height}`;
};
