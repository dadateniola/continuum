// Picture: an image in a frame, with loading states and optional motion.
// Import everything from here.
//
//   <Picture src alt sizes />                  the basics
//   <Decor src />                              decorative assets
//   <PictureConfig value={{ parallax: true }}> site-wide defaults
//   useImageLoader(src)                        the loading state, for your own component

export { default as Picture } from "./picture";
export { default as Decor } from "./presets/decor";
export { PictureConfig, usePictureConfig, PICTURE_DEFAULTS } from "./config";
export { useImageLoader } from "./hooks/use-image-loader";

export type {
  DecorProps,
  ImageSource,
  PictureProps,
  PicturePhase,
  PictureRatio,
  PictureStates,
  PictureSource,
  PictureParallax,
  PicturePlaceholder,
  PictureImageOptions,
} from "./types";
export type { PictureConfigValue, PictureSettings } from "./config";
export type { LoadPhase } from "./hooks/use-image-loader";
