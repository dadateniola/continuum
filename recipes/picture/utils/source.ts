// Small facts about an image source.

// Types
import type { ImageSource } from "../types";

/** Null, undefined and blank strings mean "no image". */
export const hasImage = (
  src: ImageSource | null | undefined,
): src is ImageSource =>
  typeof src === "string" ? src.trim() !== "" : Boolean(src);

/** The URL of a source (a static import carries it as `.src`). */
export const sourceUrl = (src: ImageSource) =>
  typeof src === "string" ? src : src.src;
