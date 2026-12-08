"use client";

import Image from "next/image";
import { useState } from "react";

// Imports
import { cn } from "@/utils/cn";
import { shared } from "@/recipes/shared-elements/shared";

type PictureProps = {
  src: string;
  alt: string;
  /** Rendered width per breakpoint, e.g. "(min-width: 768px) 50vw, 100vw". */
  sizes: string;
  /**
   * Width / height. Reserves the frame's height before the image loads, so
   * the page doesn't jump (and scroll positions stay valid). Omit when the
   * frame is sized by its parent (`className="absolute inset-0"`, h-full…).
   */
  ratio?: number;
  /** Load first (above the fold, a shared element's destination). */
  preload?: boolean;
  /** Frame classes (size, position, rounding). */
  className?: string;
  /** Image classes (object-position…). */
  imageClassName?: string;
  /**
   * Shared element id: the frame flies to / from the element with the same
   * id on the next page (recipes/shared-elements).
   */
  sharedId?: string;
  /**
   * Scroll reveal (see components/motion/reveals): the frame opens from the
   * bottom as it enters the screen, the image settling from a zoom.
   */
  reveal?: boolean;
  /** Slow vertical drift of the image as the page scrolls. */
  parallax?: boolean;
};

/**
 * An image in a frame: the frame holds the space and shows a soft pulse
 * while loading, the image fades in once it has loaded. If it fails, the
 * frame stays with a small label.
 */
const Picture = ({
  src,
  alt,
  sizes,
  ratio,
  preload,
  className,
  imageClassName,
  sharedId,
  reveal,
  parallax,
}: PictureProps) => {
  const [phase, setPhase] = useState<"loading" | "loaded" | "error">("loading");

  return (
    <div
      {...(sharedId ? shared(sharedId) : {})}
      data-phase={phase}
      data-reveal={reveal ? "image" : undefined}
      data-parallax={parallax || undefined}
      style={ratio ? { aspectRatio: ratio } : undefined}
      className={cn(
        "group relative overflow-hidden bg-placeholder",
        // Pulse only while loading
        "data-[phase=loading]:animate-image-pulse",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
        // Preloaded images are above the fold (or a shared element's
        // destination): never lazy
        loading={preload ? "eager" : undefined}
        // Next calls onLoad for images that finished before hydration too
        onLoad={() => setPhase("loaded")}
        onError={() => setPhase("error")}
        className={cn(
          "object-cover opacity-0 transition-opacity duration-(--image-fade) ease-out",
          "group-data-[phase=loaded]:opacity-100",
          imageClassName,
        )}
      />

      {phase === "error" && (
        <span aria-hidden className="label absolute bottom-3 left-3 text-muted">
          Image unavailable
        </span>
      )}
    </div>
  );
};

export default Picture;
