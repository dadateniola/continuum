// Every type Picture uses, with what each option does. Start here to see
// what a Picture can be told.

// Types
import type { ImageProps, StaticImageData } from "next/image";

/** A path or URL, or a static import (which also carries its size). */
export type ImageSource = string | StaticImageData;

/**
 * Where an image is: `empty` (no src given), `loading`, `loaded`, `error`.
 * It's on the frame as `data-phase`, for styling (`group-data-[phase=…]`).
 */
export type PicturePhase = "empty" | "loading" | "loaded" | "error";

/**
 * The frame's shape (CSS aspect-ratio):
 * - a number: `1.25` (width / height)
 * - a string: `"16/9"` (anything CSS aspect-ratio accepts)
 * - `{ width, height }`: a CMS image's size, passed as is
 * - `"intrinsic"`: the source's own size (static imports only; else square)
 */
export type PictureRatio =
  number | (string & {}) | { width: number; height: number } | "intrinsic";

/**
 * Scroll parallax:
 * - `true` or `"inner"`: the image drifts inside its frame (cover only). The
 *   frame clips it; the image is drawn a little larger so no edge shows.
 * - `"float"`: the whole image drifts, unclipped (decor floating over a page).
 * - `{ float: speed }`: float at your own speed (share of the screen height
 *   it drifts each way). Negative drifts the other way; mix speeds for depth.
 * - `{ shift: percent }`: inner, with your own distance (% of the image).
 * - `false`: off.
 * When a Picture doesn't say, the site's default applies (config.tsx).
 */
export type PictureParallax =
  boolean | "inner" | "float" | { float: number } | { shift: number };

/**
 * The placeholder's look:
 * - `true`: the site's tint, pulsing (picture.css).
 * - `"blur"`: a blurred preview of the image itself. Static imports carry
 *   one (`blurDataURL`); for other sources pass `imageProps.blurDataURL`.
 * - `{ color }`: a flat colour, pulsing (a CMS image's dominant colour).
 * - `false`: none (the image fades in by itself).
 */
export type PicturePlaceholder = boolean | "blur" | { color: string };

/**
 * Another image for other screens (art direction): a portrait crop on
 * phones, a wide one on desktops. The first whose `media` matches wins;
 * otherwise `src`.
 */
export type PictureSource = {
  /** A media query: "(max-width: 767px)", "(orientation: portrait)". */
  media: string;
  src: ImageSource;
};

/** How the image sits inside its frame. */
export type PictureImageOptions = {
  /** "cover" (default) fills the frame, cropping; "contain" shows it all. */
  fit?: "cover" | "contain";
  /** Which part stays in view when cropped (CSS object-position): "50% 20%". */
  position?: string;
  /** Classes on the <img> itself (grayscale, blend modes…). */
  className?: string;
};

/**
 * What shows while the image loads, and when it's missing or fails.
 *
 * With a placeholder (the default), it covers the image and fades away once
 * the image has loaded: the image itself is never transparent, so the
 * browser measures it (LCP) as soon as it's painted, and heroes fade in too.
 *
 * Without one (`placeholder: false`, or `states={false}`), the image fades
 * in by itself.
 */
export type PictureStates = {
  /** Fade in once loaded. Default: true. False: appears at once. */
  fade?: boolean;
  /** The cover while loading (see PicturePlaceholder). Default: true. */
  placeholder?: PicturePlaceholder;
  /** Icon and label when there's no image or it fails. Default: true. */
  indicator?: boolean;
  /** Text beside the icon when there's no src. `false`: icon only. */
  emptyLabel?: string | false;
  /** Text beside the icon when the image fails. `false`: icon only. */
  errorLabel?: string | false;
};

export type PictureProps = {
  /** Missing, null or "" shows the empty state instead of an image. */
  src?: ImageSource | null;
  /**
   * What the image tells you that the text around it doesn't. `""` when
   * it's decorative or repeats nearby text: screen readers skip it. Never a
   * filler like "image" or "photo".
   */
  alt: string;
  /** How wide it shows: "100vw", "(min-width: 768px) 50vw, 100vw". */
  sizes: string;

  // Frame --------------------------------------------------------------
  /** The frame's shape. Omit when className sizes the frame. */
  ratio?: PictureRatio;
  /** Cover the nearest positioned parent instead (backgrounds). */
  fill?: boolean;
  /** Frame classes: size, placement, rounding. */
  className?: string;
  style?: React.CSSProperties;

  // Image --------------------------------------------------------------
  /** Fit, position and classes for the <img>. */
  image?: PictureImageOptions;
  /** Other images for other screens (art direction). */
  sources?: PictureSource[];
  /** Shown instead if `src` fails. If it fails too: the error state. */
  fallbackSrc?: ImageSource;
  /**
   * Above the fold (a hero, the LCP image): never lazy, fetched first, and
   * on the first load also preloaded in the page head. It still fades in,
   * under its placeholder.
   */
  preload?: boolean;
  /**
   * First load only: the first page's intro waits for this image to load
   * (at most the site's `loadTimeout`), so a hero is never still loading
   * while the intro plays. For the image the intro is built around.
   */
  holdIntro?: boolean;
  /**
   * Anything else for next/image: `quality`, `unoptimized` (tiny files like
   * logos, to save the image optimization quota), `loading`…
   */
  imageProps?: Omit<
    ImageProps,
    "src" | "alt" | "sizes" | "fill" | "preload" | "onLoad" | "onError" | "ref"
  >;

  // States -------------------------------------------------------------
  /**
   * Loading, empty and error looks. `false`: none of them (decor that's
   * simply there or not): the image fades in once loaded, a missing or
   * failed one leaves nothing.
   */
  states?: PictureStates | false;

  // Motion -------------------------------------------------------------
  /** Scroll parallax. Default: the site's (config.tsx), off unless set. */
  parallax?: PictureParallax;
  /**
   * Scroll reveal: the frame opens from the bottom as it comes on screen,
   * the image settling from a zoom. Inside a page, never before the page
   * itself is revealed; never onto an image still loading (it waits, at most
   * the site's `loadTimeout`).
   */
  reveal?: boolean;
  /**
   * Zoom the image a little on hover: of the frame, or of an ancestor with
   * Tailwind's `group` class (a card link). `true`: the site's scale; or a
   * scale of your own (1.05). Not under reduced motion.
   */
  hover?: boolean | number;
  /**
   * Shared element id (recipes/shared-elements): the image flies to or from
   * the Picture with the same id on the next page.
   */
  shared?: string;

  // Events -------------------------------------------------------------
  /** Called once the image has loaded or failed (again for a new src). */
  onReady?: (phase: "loaded" | "error") => void;
};

/** A Picture for decorative assets: alt defaults to "". */
export type DecorProps = Omit<PictureProps, "alt"> & { alt?: string };
