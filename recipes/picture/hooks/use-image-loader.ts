// Where one image is in loading: `loading`, `loaded` or `error`. Picture's
// building block, and usable on its own for a custom image component.

// Types
import type { ImageSource } from "../types";

// Imports
import { useCallback, useRef, useState } from "react";
import { sourceUrl } from "../utils/source";

export type LoadPhase = "loading" | "loaded" | "error";

type Settled = { src: string; phase: Exclude<LoadPhase, "loading"> };

/**
 * Tracks one image's loading. Wire `ref`, `onLoad` and `onError` onto its
 * <Image> or <img>.
 *
 * The result is stored with the src it belongs to, so a new src reads as
 * "loading" at once, and a late event from the old src can't mark the new
 * one loaded.
 *
 * @example
 * const { phase, ref, onLoad, onError } = useImageLoader(src);
 * <img ref={ref} src={src} onLoad={onLoad} onError={onError} data-phase={phase} />
 */
export const useImageLoader = (src: ImageSource) => {
  const url = sourceUrl(src);
  const [settled, setSettled] = useState<Settled | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const phase: LoadPhase = settled?.src === url ? settled.phase : "loading";

  const settle = useCallback(
    (next: Settled["phase"]) => setSettled({ src: url, phase: next }),
    [url],
  );

  const onLoad = useCallback(
    (event?: React.SyntheticEvent<HTMLImageElement>) => {
      // A late event from the previous src, while the new one still loads
      const img = event?.currentTarget ?? imageRef.current;
      if (img && !img.complete) return;
      settle("loaded");
    },
    [settle],
  );

  const onError = useCallback(() => settle("error"), [settle]);

  // Images that finished before hydration (next/image reports those itself;
  // a plain <img> doesn't)
  const ref = useCallback(
    (img: HTMLImageElement | null) => {
      imageRef.current = img;
      if (img?.complete && img.currentSrc) {
        settle(img.naturalWidth > 0 ? "loaded" : "error");
      }
    },
    [settle],
  );

  return { phase, ref, imageRef, onLoad, onError };
};
