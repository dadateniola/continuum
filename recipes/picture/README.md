# Picture

An image in a frame. The frame holds the image's space before it loads, so
the page never jumps. A placeholder covers the image while it loads and fades
away once it's in. A missing or failed image shows a small indicator. On top
of that, each Picture can move: parallax, a scroll reveal, a hover zoom, a
shared element flight. All of it is optional.

```tsx
import { Picture } from "@/recipes/picture";

<Picture src="/images/street.jpg" alt="A quiet lane at dawn" sizes="50vw" />;
```

`src`, `alt` and `sizes` are the only required props. Everything below builds
on them, one idea at a time.

## Contents

1. [Setup](#setup)
2. [The ladder: from one image to the full set](#the-ladder)
3. [Every prop](#every-prop)
4. [Site-wide defaults: PictureConfig](#site-wide-defaults-pictureconfig)
5. [Colours and timing: CSS variables](#colours-and-timing-css-variables)
6. [How it works](#how-it-works)
7. [Building your own](#building-your-own)
8. [Files](#files)
9. [Checks](#checks)

## Setup

**Adding it:** in a site made with the Continuum CLI, run
`npx create-continuum add picture`
(or `npx github:dadateniola/continuum add picture`). It copies this folder and sets up
what it needs (shared files, npm packages, stylesheets). The steps below are
for wiring it in, and for adding it by hand.

1. Copy `recipes/picture/` into the site.
2. Import its CSS once, right after Tailwind, in `app/globals.css`:

   ```css
   @import "tailwindcss";
   @import "../recipes/picture/picture.css";
   ```

3. Optional: set the site's defaults once (parallax on everywhere, other
   labels…) by wrapping the app shell in `<PictureConfig>`. See below.

Picture uses `next/image`, Tailwind, GSAP (`@/lib/gsap`) and the transition
engine (`@/transition`): it scrolls with the page it's on, and its reveal
waits for the page transition. It also works outside a page (a menu, the
navbar) and outside `TransitionProvider`.

The shared element prop needs `recipes/shared-elements` for the flight
itself; everything else is self-contained.

## The ladder

Each step adds one idea. Use only what you need.

### 0. An image

```tsx
<Picture src={src} alt="…" sizes="(min-width: 768px) 50vw, 100vw" />
```

You get: a frame the size of its className, a pulsing placeholder that fades
away when the image has loaded, an indicator if it fails or `src` is empty.

`sizes` tells the browser how wide the image shows, so it downloads the right
file. Every Picture fills its frame, so it's always required.

### 1. The frame

```tsx
<Picture … ratio={4 / 5} />                       // a number
<Picture … ratio="16/9" />                        // a string
<Picture … ratio={{ width: 1920, height: 1280 }} />  // a CMS image's size, as is
<Picture src={staticImport} … ratio="intrinsic" />  // the file's own size

<div className="relative h-96">
  <Picture … fill />                              // covers its positioned parent
</div>
```

Without `ratio` or `fill`, give the frame a size in `className`
(`h-[60svh] w-full`, `aspect-4/5 md:aspect-3/2`).

### 2. The image inside

```tsx
<Picture … image={{ fit: "contain" }} />          // show all of it
<Picture … image={{ position: "50% 20%" }} />     // what stays in view when cropped
<Picture … image={{ className: "grayscale" }} />  // classes on the <img>
<Picture … imageProps={{ quality: 90 }} />        // anything else for next/image
```

### 3. Heroes

```tsx
<Picture … preload />
<Picture … preload holdIntro />
```

- `preload`: for images above the fold (the LCP image). Never lazy, fetched
  first, and on the first load also preloaded in the page head (where it
  helps LCP). A page navigated to doesn't add a preload link: its image is
  requested at once anyway, and a late link would be a second request. It
  still fades in, under its placeholder.
- `holdIntro` (first load only): the first page's intro waits for this image,
  at most the site's `loadTimeout` (2s). Use it on the image the intro is
  built around, so the intro never plays while it's still loading.

### 4. Loading, missing and failed

```tsx
<Picture … states={{ placeholder: "blur" }} />             // the image's own blurred preview
<Picture … states={{ placeholder: { color: "#8a6f4d" } }} />  // a colour (a CMS dominant colour)
<Picture … states={{ placeholder: false }} />              // no cover: the image fades in itself
<Picture … states={{ fade: false }} />                     // appears at once
<Picture … states={{ emptyLabel: "Photo coming soon", errorLabel: false }} />
<Picture … states={{ indicator: false }} />                // no icon or label
<Picture … states={false} />                               // none of it (decor)
<Picture … fallbackSrc="/images/default.jpg" />            // tried if src fails
```

`states={false}` is for images that are simply there or not: no placeholder,
no indicator. The image fades in once loaded; a missing or failed one leaves
nothing.

`"blur"` needs a preview image: static imports carry one; for a URL, pass
`imageProps={{ blurDataURL }}` (from your CMS). Without one, it shows the tint
and warns in development.

### 5. Motion

```tsx
<Picture … parallax />                    // drifts inside its frame (the site's distance)
<Picture … parallax={{ shift: 10 }} />    // further: 10% of its height each way
<Picture … parallax="float" />            // drifts unclipped (decor floating over the page)
<Picture … parallax={{ float: -0.08 }} /> // float at its own speed; negative goes the other way
<Picture … reveal />                      // the frame opens from the bottom when scrolled to
<Picture … hover />                       // zooms a little when hovered
<Picture … hover={1.08} />                // its own zoom
<Picture … shared={`project-${slug}`} />  // flies to the Picture with the same id on the next page
```

- **Parallax** is off by default. Turn it on for the whole site in
  `PictureConfig` instead of on each image (below). Inner parallax needs
  `fit: "cover"`. Never runs under reduced motion, or on a missing or failed
  image.
- **Reveal** waits for the page to be revealed (never unseen behind a page
  transition), and for its image to load (at most `loadTimeout`). A shared
  element that just landed skips it.
- **Hover** zooms when the frame is hovered, or any parent with Tailwind's
  `group` class: put `group` on a card link to zoom when the card is hovered.
- They combine: `reveal parallax hover` animate different layers.

### 6. Other screens (art direction)

```tsx
<Picture
  src={wide}
  sources={[{ media: "(max-width: 767px)", src: portrait }]}
  className="aspect-4/5 md:aspect-3/2"
  …
/>
```

The first source whose media query matches is shown instead of `src`. Change
the frame's shape per screen with responsive classes, as above. `preload`
preloads `src` only.

### 7. Events

```tsx
<Picture … onReady={(phase) => …} />   // "loaded" or "error", once per source
```

The frame also carries `data-phase` (`empty`, `loading`, `loaded`, `error`)
for styling and tests.

### 8. Presets

```tsx
import { Decor } from "@/recipes/picture";

<Decor src={flower} sizes="200px" className="absolute -top-10 right-0 w-48" />;
```

`Decor` is Picture for decorative assets: `alt=""`, `ratio="intrinsic"`,
`states={false}`, `parallax="float"`, and it ignores the pointer. Any prop
overrides these. A preset is just a component that passes defaults to
Picture: make your own the same way (`presets/decor.tsx`).

## Every prop

| Prop                 | Type                                               | Default      | What it does                                   |
| -------------------- | -------------------------------------------------- | ------------ | ---------------------------------------------- |
| `src`                | path, URL, static import, null                     | –            | The image. Empty shows the empty state         |
| `alt`                | string                                             | required     | What the image tells you; `""` when decorative |
| `sizes`              | string                                             | required     | How wide it shows                              |
| `ratio`              | number, string, `{ width, height }`, `"intrinsic"` | –            | The frame's shape                              |
| `fill`               | boolean                                            | false        | Cover the positioned parent                    |
| `className`, `style` |                                                    |              | On the frame                                   |
| `image`              | `{ fit, position, className }`                     | cover        | The image inside the frame                     |
| `sources`            | `{ media, src }[]`                                 | –            | Other images for other screens                 |
| `fallbackSrc`        | source                                             | –            | Tried if `src` fails                           |
| `preload`            | boolean                                            | false        | Above the fold: preloaded, eager               |
| `holdIntro`          | boolean                                            | false        | First load: the intro waits for this image     |
| `imageProps`         | next/image props                                   | –            | `quality`, `unoptimized`, `blurDataURL`…       |
| `states`             | object or false                                    | all on       | Placeholder, fade, indicator, labels           |
| `parallax`           | boolean, `"float"`, `{ shift }`, `{ float }`       | site's (off) | Scroll parallax                                |
| `reveal`             | boolean                                            | false        | Open the frame when scrolled to                |
| `hover`              | boolean or scale                                   | false        | Zoom on hover                                  |
| `shared`             | string                                             | –            | Shared element id                              |
| `onReady`            | `(phase) => void`                                  | –            | Loaded or failed                               |

The full descriptions are in `types.ts`, where each prop is documented.

## Site-wide defaults: PictureConfig

Every Picture reads its defaults from the nearest `<PictureConfig>`. Wrap the
app shell once to set them for the whole site; nest another to change them
for one part of it. A Picture's own props always win.

```tsx
// the app shell (shell.tsx in the starter)
import { PictureConfig } from "@/recipes/picture";

const PICTURES = { parallax: true, parallaxShift: 6 }; // outside the component: a stable object

<PictureConfig value={PICTURES}>…the whole app…</PictureConfig>;
```

| Setting         | Default                                 | What it does                                                                                                                        |
| --------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `parallax`      | `false`                                 | What `parallax` means when a Picture doesn't set it. `true` turns it on for every cover image (opt one out with `parallax={false}`) |
| `parallaxShift` | 5                                       | Inner parallax: % of the image's height it travels each way                                                                         |
| `floatSpeed`    | 0.05                                    | Float parallax: share of the screen height it drifts each way                                                                       |
| `hoverScale`    | 1.04                                    | The zoom for `hover`                                                                                                                |
| `loadTimeout`   | 2000                                    | Longest a reveal or a held intro waits for an image (ms)                                                                            |
| `states`        | all on, "No image", "Image unavailable" | The loading, empty and error looks; set any of them                                                                                 |

## Colours and timing: CSS variables

Set in `picture.css`; override them in your own `:root` (after the import):

| Variable                                           | What it is                          |
| -------------------------------------------------- | ----------------------------------- |
| `--picture-placeholder`                            | The placeholder's tint              |
| `--picture-pulse`                                  | The lighter tint it pulses to       |
| `--picture-indicator`                              | The missing / failed icon and label |
| `--picture-fade`                                   | How long the fade takes             |
| `--picture-hover-duration`, `--picture-hover-ease` | How the hover zoom moves            |

To theme one Picture (a dark menu), set them in its className:

```tsx
<Picture … className="[--picture-placeholder:var(--color-ink-soft)] [--picture-pulse:var(--color-ink)]" />
```

## How it works

```
frame        [data-picture]          size, ratio, clip; the reveal opens it
  media      [data-picture-media]    the layer parallax moves
    img                              next/image, filling the layer (hover and reveal zoom it)
  placeholder                        covers the image until it has loaded
  status                             icon and label when missing or failed
```

- **Why the placeholder covers the image.** Fading an image in from
  transparent hides it from the browser's LCP measurement until it's visible,
  which is why preloaded heroes used to skip the fade and pop in. Here the
  image is never transparent: the placeholder above it fades away instead.
  The browser measures the image as soon as it's painted, and every image,
  heroes included, fades in the same way. Without a placeholder
  (`states={false}`), there's nothing to fade, so the image fades itself.
- **Each effect has its own layer**, so they never fight: the reveal clips the
  frame, parallax moves the media layer, the reveal's zoom and the hover zoom
  scale the image (hover with CSS `scale`, the reveal with GSAP `transform`).
- **Inside a page**, effects use the page's own scroller (each page scrolls
  on its own) and wait until the page is mounted; the reveal waits for the
  page's reveal. Outside a page, they use the window.
- **Inner parallax draws the image larger** than its frame, so `sizes` is
  scaled up to match, and the browser picks a sharp enough file.
- **Preload only in the first HTML.** Picture knows whether it's rendering
  the server's HTML (or hydrating it) or was mounted later, and only asks
  for the preload link in the first case.
- **Loading state is tied to the src**: changing `src` starts again at
  "loading", and a late event from the old one can't mark the new one loaded.
- **Shared elements**: the flying copy starts and lands with the image where
  each end shows it (parallax and zoom included), so nothing jumps.
- Internals use Tailwind's named group `group/picture`, so a plain `group`
  on a parent stays yours.

## Building your own

`useImageLoader(src)` is the loading state on its own, for an image component
of your own:

```tsx
import { useImageLoader } from "@/recipes/picture";

const { phase, ref, onLoad, onError } = useImageLoader(src);
<img
  ref={ref}
  src={src}
  onLoad={onLoad}
  onError={onError}
  data-phase={phase}
/>;
```

The parts (`parts/placeholder.tsx`, `parts/status.tsx`) and effects
(`effects/parallax.ts`, `effects/reveal.ts`) are small files with one job
each: copy one to use it elsewhere.

## Files

| File                                                  | What it is                              |
| ----------------------------------------------------- | --------------------------------------- |
| `index.ts`                                            | What a site imports                     |
| `picture.tsx`                                         | Picture: puts the pieces below together |
| `types.ts`                                            | Every prop and option, documented       |
| `config.tsx`                                          | `PictureConfig` and the defaults        |
| `picture.css`                                         | Colours, timing, the pulse              |
| `parts/placeholder.tsx`                               | The cover: tint, colour or blur         |
| `parts/status.tsx`                                    | The missing / failed indicator          |
| `effects/use-frame-gsap.ts`                           | Runs an effect with the right scroller  |
| `effects/parallax.ts`                                 | Inner and float parallax                |
| `effects/reveal.ts`                                   | The scroll reveal                       |
| `hooks/use-image-loader.ts`                           | Loading state for one image             |
| `utils/ratio.ts`, `utils/sizes.ts`, `utils/source.ts` | Small helpers                           |
| `presets/decor.tsx`                                   | Decor                                   |
| `PROMPT.md`                                           | The setup as an instruction for an AI   |

## Checks

`tests/e2e/picture.spec.ts` covers the placeholder (default, blur, colour,
none), missing and failed images, the fallback, `onReady`, other screens,
parallax (per Picture and from `PictureConfig`), the reveal, hover and
`holdIntro`, on test pages in `tests/minimal-site` (`/picture-lab` shows every
variation: run `npx next dev tests/minimal-site -p 3232` to see them).
`tests/e2e/navigation.spec.ts` checks a shared element flight starting where
the card shows its image.
