"use client";

// Picture: an image in a frame. The frame holds the image's space (so the
// page never jumps), shows a placeholder while it loads and an indicator if
// it's missing or fails, and can move: parallax, a scroll reveal, a hover
// zoom, a shared element flight. Everything is optional; `src`, `alt` and
// `sizes` are enough.
//
//   frame   [data-picture]            the box: size, ratio, clip, reveal
//     media [data-picture-media]      the layer parallax moves
//       picture > source              other images for other screens
//       img                           next/image, filling the layer
//     placeholder                     covers the image until it has loaded
//     status                          icon + label when missing or failed
//
// Defaults come from the nearest <PictureConfig> (config.tsx). Internals use
// Tailwind's named group `group/picture`, so a plain `group` on a parent
// (a card link) stays free for your own hover styles.

// Types
import type { PictureParallax, PictureProps } from "./types";
import type { ParallaxPlan } from "./effects/parallax";
import type { PictureSettings } from "./config";

// Imports
import Image, { getImageProps } from "next/image";
import {
  useRef,
  useState,
  useEffect,
  useEffectEvent,
  useSyncExternalStore,
} from "react";
import { cn } from "@/utils/cn";
import { useIntroHold } from "@/transition/advanced";
import { Status } from "./parts/status";
import { useReveal } from "./effects/reveal";
import { usePictureConfig } from "./config";
import { useParallax } from "./effects/parallax";
import { Placeholder } from "./parts/placeholder";
import { toAspectRatio } from "./utils/ratio";
import { hasImage, sourceUrl } from "./utils/source";
import { useImageLoader } from "./hooks/use-image-loader";
import { parallaxScale, scaleSizes } from "./utils/sizes";

// True once the app has hydrated: false while rendering the server's HTML
// (and hydrating it), true for anything mounted after (a page navigated to)
const noSubscribe = () => () => {};
const useIsHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

/**
 * What `parallax` asks for, given the site's defaults. Inner parallax needs
 * a cover image (contain would show the edges move). Follows props only, not
 * loading, so server and client render the same classes and sizes.
 */
const planParallax = (
  parallax: PictureParallax,
  fit: "cover" | "contain",
  settings: PictureSettings,
): ParallaxPlan => {
  if (parallax === false) return null;
  if (parallax === "float")
    return { mode: "float", speed: settings.floatSpeed };
  if (typeof parallax === "object") {
    if ("float" in parallax) return { mode: "float", speed: parallax.float };
    return fit === "cover" ? { mode: "inner", shift: parallax.shift } : null;
  }
  return fit === "cover"
    ? { mode: "inner", shift: settings.parallaxShift }
    : null;
};

const Picture = ({
  src,
  alt,
  sizes,
  ratio,
  fill = false,
  className,
  style,
  image: { fit = "cover", position, className: imageClassName } = {},
  sources,
  fallbackSrc,
  preload,
  holdIntro = false,
  imageProps,
  states: statesProp,
  parallax: parallaxProp,
  reveal = false,
  hover = false,
  shared,
  onReady,
}: PictureProps) => {
  const settings = usePictureConfig();
  const isHydrated = useIsHydrated();
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  // States: `false` turns every look off, an object changes some of them
  const states =
    statesProp === false
      ? { ...settings.states, placeholder: false, indicator: false }
      : { ...settings.states, ...statesProp };

  // Source: src, or fallbackSrc once src has failed
  const primary = hasImage(src) ? src : undefined;
  const fallback = hasImage(fallbackSrc) ? fallbackSrc : undefined;
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const isFallback = Boolean(
    primary && fallback && failedUrl === sourceUrl(primary),
  );
  const source = isFallback ? fallback : primary;

  // Phase: "empty" without a src, else whatever the loader says
  const {
    phase: loadPhase,
    ref: imageRef,
    onLoad,
    onError: settleError,
  } = useImageLoader(source ?? "");
  const phase = source ? loadPhase : "empty";

  // A failed src tries the fallback first
  const onError = () => {
    if (primary && fallback && !isFallback) setFailedUrl(sourceUrl(primary));
    else settleError();
  };

  // Motion
  const plan = source
    ? planParallax(parallaxProp ?? settings.parallax, fit, settings)
    : null;
  useParallax(frameRef, mediaRef, phase === "error" ? null : plan);
  useReveal(frameRef, reveal, settings.loadTimeout);
  const hoverScale = hover === true ? settings.hoverScale : hover || null;

  // First load: hold the first page's intro until this image is in
  const releaseIntro = useIntroHold(holdIntro && Boolean(source));
  useEffect(() => {
    if (!holdIntro) return;
    if (phase !== "loading") return releaseIntro();
    const timer = setTimeout(releaseIntro, settings.loadTimeout);
    return () => clearTimeout(timer);
  }, [holdIntro, phase, releaseIntro, settings.loadTimeout]);

  // onReady, once per loaded or failed source
  const ready = useEffectEvent((settled: "loaded" | "error") =>
    onReady?.(settled),
  );
  const url = source ? sourceUrl(source) : null;
  useEffect(() => {
    if (phase === "loaded" || phase === "error") ready(phase);
  }, [phase, url]);

  // Placeholder look: blur needs a preview image, else it's the tint
  const { blurDataURL, ...nextImageProps } = imageProps ?? {};
  const blur =
    states.placeholder === "blur"
      ? (blurDataURL ??
        (typeof source === "object" ? source.blurDataURL : undefined))
      : undefined;
  if (
    states.placeholder === "blur" &&
    !blur &&
    process.env.NODE_ENV !== "production"
  ) {
    console.warn(
      'Picture: placeholder "blur" needs a static import or imageProps.blurDataURL; showing the tint',
    );
  }
  const color =
    typeof states.placeholder === "object"
      ? states.placeholder.color
      : undefined;

  // With a placeholder, it fades away over the image; without one, the
  // image fades in itself
  const selfFade = !states.placeholder && states.fade;

  // Indicator, and an empty frame that stands in for a meaningful image
  const showStatus =
    states.indicator && (phase === "empty" || phase === "error");
  const namedEmpty = !source && Boolean(alt) && states.indicator;

  // Inner parallax draws the image larger: ask for larger files
  const imageSizes =
    plan?.mode === "inner"
      ? scaleSizes(sizes, parallaxScale(plan.shift))
      : sizes;

  // Other images for other screens (not while showing the fallback)
  const sourceSets = isFallback
    ? []
    : (sources ?? []).map(({ media, src: alternative }) => {
        const { props } = getImageProps({
          src: alternative,
          alt: "",
          fill: true,
          sizes: imageSizes,
          quality: nextImageProps.quality,
          unoptimized: nextImageProps.unoptimized,
        });
        return { media, srcSet: props.srcSet ?? props.src, sizes: props.sizes };
      });

  const img = source && (
    <Image
      ref={imageRef}
      src={source}
      alt={alt}
      fill
      sizes={imageSizes}
      // The preload link only helps in the server's HTML (the first load).
      // A page navigated to creates its <img> at once: a link added then is a
      // second request for the same file (Chrome warns it went unused).
      preload={preload && !isHydrated}
      // Preloaded means above the fold: never lazy, fetched first
      loading={preload ? "eager" : undefined}
      fetchPriority={preload ? "high" : undefined}
      {...nextImageProps}
      onLoad={onLoad}
      onError={onError}
      style={{ objectPosition: position, ...nextImageProps.style }}
      className={cn(
        fit === "cover" ? "object-cover" : "object-contain",
        selfFade && [
          "opacity-0 transition-opacity duration-(--picture-fade) ease-out",
          "group-data-[phase=loaded]/picture:opacity-100",
        ],
        // A failed image shows nothing (not the browser's broken icon)
        "group-data-[phase=error]/picture:invisible",
        // Hover zoom: CSS `scale`, apart from the transforms GSAP animates
        hoverScale && [
          "transition-[scale] duration-(--picture-hover-duration) ease-(--picture-hover-ease)",
          "motion-safe:group-hover/picture:[scale:var(--picture-hover-scale)]",
          "motion-safe:group-hover:[scale:var(--picture-hover-scale)]",
        ],
        imageClassName,
      )}
    />
  );

  return (
    <div
      ref={frameRef}
      data-picture
      data-phase={phase}
      data-shared={shared}
      role={namedEmpty ? "img" : undefined}
      aria-label={namedEmpty ? alt : undefined}
      aria-hidden={(!source && !namedEmpty) || undefined}
      style={{
        aspectRatio: toAspectRatio(ratio, source),
        ...(hoverScale && { "--picture-hover-scale": hoverScale }),
        ...style,
      }}
      className={cn(
        "group/picture",
        fill ? "absolute inset-0" : "relative",
        // A floating image drifts out of its frame: only the others clip
        plan?.mode !== "float" && "overflow-hidden",
        className,
      )}
    >
      {source && (
        <div ref={mediaRef} data-picture-media className="absolute inset-0">
          {sourceSets.length > 0 ? (
            // Positioned like the layer: next/image's `fill` needs a
            // positioned parent
            <picture className="absolute inset-0">
              {sourceSets.map((set) => (
                <source key={set.media} {...set} />
              ))}
              {img}
            </picture>
          ) : (
            img
          )}
        </div>
      )}

      {states.placeholder && (
        <Placeholder fade={states.fade} color={color} blur={blur} />
      )}

      {showStatus && (
        <Status
          label={phase === "error" ? states.errorLabel : states.emptyLabel}
        />
      )}
    </div>
  );
};

export default Picture;
