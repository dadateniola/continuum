"use client";

// Test only: every Picture variation on one page (/picture-lab), checked by
// tests/e2e/picture.spec.ts. `holdIntro` has its own page (picture-hold.tsx).

// Imports
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/utils/cn";
import { photos, slow, FILES as FILE } from "./photos";
import { Decor, Picture, PictureConfig } from "@/recipes/picture";

/** One labelled example. */
const Example = ({
  id,
  title,
  code,
  children,
  className,
}: {
  id: string;
  title: string;
  code: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <figure data-lab={id} className={cn("flex flex-col gap-3", className)}>
    {children}
    <figcaption className="flex flex-col gap-1">
      <span className="text-[15px]">{title}</span>
      <code className="text-xs text-neutral-500 whitespace-pre-wrap">
        {code}
      </code>
    </figcaption>
  </figure>
);

const Section = ({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: React.ReactNode;
}) => (
  <section className="px-8 py-20 border-t border-neutral-200">
    <h2 className="text-4xl font-semibold">{title}</h2>
    <p className="mt-3 max-w-xl text-neutral-500">{note}</p>
    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-14 items-start">
      {children}
    </div>
  </section>
);

const PictureLabPage = () => {
  // Bumped by "Load again": slow images get a new URL, so they load again
  const [version, setVersion] = useState(0);
  const [ready, setReady] = useState("waiting");

  return (
    <main className="pt-16 pb-40">
      {/* Hero: preloaded, still fades in under its placeholder */}
      <header className="px-8">
        <p className="text-xs uppercase">Test page</p>
        <h1 className="mt-4 text-6xl font-semibold">Picture lab</h1>
        <Example
          id="hero"
          title="Hero: preload, fades in under its placeholder (never a transparent <img>)"
          code={`<Picture src alt sizes="100vw" preload className="h-[60svh]" />`}
          className="mt-10"
        >
          <Picture
            {...photos.moon}
            sizes="100vw"
            preload
            className="h-[60svh]"
          />
        </Example>
        <button
          type="button"
          data-lab-reload
          onClick={() => setVersion((v) => v + 1)}
          className="mt-10 text-sm underline"
        >
          Load the slow images again
        </button>
      </header>

      <Section
        title="Frame"
        note="The frame holds the image's space before it loads. Its shape comes from ratio (any form), its classes, or its parent (fill)."
      >
        <Example
          id="ratio-number"
          title="ratio: a number"
          code={`ratio={4 / 5}`}
        >
          <Picture {...photos.wisteria} ratio={4 / 5} sizes="33vw" />
        </Example>
        <Example
          id="ratio-string"
          title="ratio: a string"
          code={`ratio="16/9"`}
        >
          <Picture {...photos.snowCar} ratio="16/9" sizes="33vw" />
        </Example>
        <Example
          id="ratio-size"
          title="ratio: a CMS size, as is"
          code={`ratio={{ width: 1920, height: 1280 }}`}
        >
          <Picture
            {...photos.sunStreet}
            ratio={{ width: 1920, height: 1280 }}
            sizes="33vw"
          />
        </Example>
        <Example
          id="ratio-intrinsic"
          title="ratio: intrinsic (a static import's own size)"
          code={`import moon from "…/moon.jpg"\n<Picture src={photos.moon.src} ratio="intrinsic" />`}
        >
          <Picture
            src={photos.moon.src}
            alt=""
            ratio="intrinsic"
            sizes="33vw"
          />
        </Example>
        <Example
          id="contain"
          title="image: contain, on a tinted frame"
          code={`image={{ fit: "contain" }} className="bg-neutral-200"`}
        >
          <Picture
            {...photos.wisteria}
            ratio={1}
            sizes="33vw"
            image={{ fit: "contain" }}
            className="bg-neutral-200"
          />
        </Example>
        <Example
          id="position"
          title="image: position (what stays in view when cropped)"
          code={`image={{ position: "50% 0%" }}`}
        >
          <Picture
            {...photos.wisteria}
            ratio={2}
            sizes="33vw"
            image={{ position: "50% 0%" }}
          />
        </Example>
        <Example
          id="fill"
          title="fill: covers its positioned parent (a background)"
          code={`<div className="relative h-64"><Picture fill … /></div>`}
        >
          <div className="relative h-64 flex items-end p-4">
            <Picture {...photos.snowCar} fill sizes="33vw" />
            <span className="relative text-sm text-white">
              Text over a backdrop
            </span>
          </div>
        </Example>
      </Section>

      <Section
        title="Loading"
        note="Served 2.5s late on purpose. With a placeholder, it covers the image and fades away once loaded. Without one, the image fades in itself, or just appears."
      >
        <Example
          id="slow-placeholder"
          title="Placeholder (default): pulses, then fades away"
          code={`<Picture src alt sizes />`}
        >
          <Picture
            key={`a${version}`}
            src={slow(FILE.street, 2500, version)}
            alt=""
            ratio={4 / 5}
            sizes="33vw"
            imageProps={{ unoptimized: true }}
          />
        </Example>
        <Example
          id="slow-self-fade"
          title="No placeholder: the image fades in itself"
          code={`states={{ placeholder: false }}`}
        >
          <Picture
            key={`b${version}`}
            src={slow(FILE.wisteria, 2500, version)}
            alt=""
            ratio={4 / 5}
            sizes="33vw"
            imageProps={{ unoptimized: true }}
            states={{ placeholder: false }}
          />
        </Example>
        <Example
          id="slow-no-fade"
          title="No fade: the placeholder goes at once"
          code={`states={{ fade: false }}`}
        >
          <Picture
            key={`c${version}`}
            src={slow(FILE.snow, 2500, version)}
            alt=""
            ratio={4 / 5}
            sizes="33vw"
            imageProps={{ unoptimized: true }}
            states={{ fade: false }}
          />
        </Example>
        <Example
          id="slow-dark"
          title="Themed: a dark placeholder, by its CSS variables"
          code={`className="[--picture-placeholder:#2b2a27] [--picture-pulse:#3a3934]"`}
        >
          <Picture
            key={`d${version}`}
            src={slow(FILE.street, 2500, version)}
            alt=""
            ratio={4 / 5}
            sizes="33vw"
            imageProps={{ unoptimized: true }}
            className="[--picture-placeholder:#2b2a27] [--picture-pulse:#3a3934]"
          />
        </Example>
        <Example
          id="slow-bare"
          title="states={false}: nothing, then the image fades in"
          code={`states={false}`}
        >
          <Picture
            key={`e${version}`}
            src={slow(FILE.wisteria, 2500, version)}
            alt=""
            ratio={4 / 5}
            sizes="33vw"
            imageProps={{ unoptimized: true }}
            states={false}
          />
        </Example>
      </Section>

      <Section
        title="Placeholder looks"
        note="Served 2.5s late too. A blurred preview of the image (static imports carry one), or a flat colour (a CMS image's dominant colour)."
      >
        <Example
          id="slow-blur"
          title="Blur: the image's own preview"
          code={`states={{ placeholder: "blur" }}  // static import, or imageProps.blurDataURL`}
        >
          <Picture
            key={`f${version}`}
            src={slow(FILE.moon, 2500, version)}
            alt=""
            ratio={16 / 9}
            sizes="33vw"
            imageProps={{
              unoptimized: true,
              blurDataURL: photos.moon.src.blurDataURL,
            }}
            states={{ placeholder: "blur" }}
          />
        </Example>
        <Example
          id="slow-color"
          title="A colour of its own"
          code={`states={{ placeholder: { color: "#8a6f4d" } }}`}
        >
          <Picture
            key={`g${version}`}
            src={slow(FILE.street, 2500, version)}
            alt=""
            ratio={16 / 9}
            sizes="33vw"
            imageProps={{ unoptimized: true }}
            states={{ placeholder: { color: "#8a6f4d" } }}
          />
        </Example>
      </Section>

      <Section
        title="Missing and failed"
        note="No src shows the empty state; a src that fails shows the error state. Both can be relabelled, reduced to the icon, or turned off."
      >
        <Example
          id="empty"
          title="No src, with alt: a named empty frame"
          code={`src={null} alt="Portrait"`}
        >
          <Picture
            src={null}
            alt="Portrait of the founder"
            ratio={4 / 5}
            sizes="33vw"
          />
        </Example>
        <Example
          id="empty-label"
          title="Your own empty label"
          code={`states={{ emptyLabel: "Photo coming soon" }}`}
        >
          <Picture
            src=""
            alt=""
            ratio={4 / 5}
            sizes="33vw"
            states={{ emptyLabel: "Photo coming soon" }}
          />
        </Example>
        <Example
          id="error"
          title="A src that fails"
          code={`src="/images/missing.jpg"`}
        >
          <Picture
            src="/images/missing.jpg"
            alt=""
            ratio={4 / 5}
            sizes="33vw"
          />
        </Example>
        <Example
          id="error-icon"
          title="Icon only"
          code={`states={{ errorLabel: false }}`}
        >
          <Picture
            src="/images/missing.jpg"
            alt=""
            ratio={4 / 5}
            sizes="33vw"
            states={{ errorLabel: false }}
          />
        </Example>
        <Example
          id="error-bare"
          title="states={false}: a failed image leaves nothing"
          code={`states={false}`}
        >
          <div className="outline outline-dashed outline-neutral-300">
            <Picture
              src="/images/missing.jpg"
              alt=""
              ratio={4 / 5}
              sizes="33vw"
              states={false}
            />
          </div>
        </Example>
        <Example
          id="fallback"
          title="fallbackSrc: tried when src fails"
          code={`src="/images/missing.jpg" fallbackSrc="/images/…car.jpg"`}
        >
          <Picture
            src="/images/missing.jpg"
            fallbackSrc={photos.snowCar.src}
            alt=""
            ratio={4 / 5}
            sizes="33vw"
          />
        </Example>
        <Example
          id="ready"
          title={`onReady: ${ready}`}
          code={`onReady={(phase) => …}`}
        >
          <Picture
            {...photos.coffee}
            ratio={4 / 5}
            sizes="33vw"
            onReady={(phase) => setReady(phase)}
          />
        </Example>
      </Section>

      <Section
        title="Parallax"
        note="Off by default. Turn it on per Picture, or for a whole site or section with PictureConfig. Inner moves the image inside its frame (cover only); float moves it unclipped."
      >
        <Example
          id="parallax-inner"
          title="Inner (the site's shift)"
          code={`parallax`}
        >
          <Picture
            {...photos.colourStreet}
            ratio={3 / 4}
            sizes="33vw"
            parallax
          />
        </Example>
        <Example
          id="parallax-shift"
          title="Inner, further"
          code={`parallax={{ shift: 12 }}`}
        >
          <Picture
            {...photos.oldTown}
            ratio={3 / 4}
            sizes="33vw"
            parallax={{ shift: 12 }}
          />
        </Example>
        <Example
          id="parallax-off"
          title="Off (the default)"
          code={`<Picture … />`}
        >
          <Picture {...photos.coffee} ratio={3 / 4} sizes="33vw" />
        </Example>
        <Example
          id="decor"
          title="Decor: floats, unclipped, no states, ignores the pointer"
          code={`<Decor src={photos.moon.src} className="w-40" />\n<Decor … parallax={{ float: -0.08 }} />`}
          className="md:col-span-2"
        >
          <div className="relative h-80 flex items-center justify-around">
            <Decor src={photos.moon.src} className="w-40" sizes="160px" />
            <Decor
              src={photos.moon.src}
              className="w-28"
              sizes="112px"
              parallax={{ float: -0.08 }}
            />
          </div>
        </Example>
      </Section>

      <PictureConfig value={{ parallax: true }}>
        <Section
          title="PictureConfig"
          note={`This section is wrapped in <PictureConfig value={{ parallax: true }}>: these Pictures drift without asking. The same at the top of a site turns parallax on everywhere.`}
        >
          <Example
            id="config-on"
            title="No parallax prop: on from the config"
            code={`<Picture … />`}
          >
            <Picture {...photos.sunStreet} ratio={4 / 5} sizes="33vw" />
          </Example>
          <Example
            id="config-off"
            title="A Picture can still opt out"
            code={`parallax={false}`}
          >
            <Picture
              {...photos.wisteria}
              ratio={4 / 5}
              sizes="33vw"
              parallax={false}
            />
          </Example>
        </Section>
      </PictureConfig>

      <Section
        title="Other screens, hover"
        note="sources: another image where a media query matches (narrow this window under 768px). hover: a small zoom, on the frame or on a parent with Tailwind's group class."
      >
        <Example
          id="sources"
          title="sources: a portrait crop under 768px"
          code={`sources={[{ media: "(max-width: 767px)", src: wisteria }]}`}
        >
          <Picture
            {...photos.sunStreet}
            sizes="33vw"
            className="aspect-4/5 md:aspect-3/2"
            sources={[
              { media: "(max-width: 767px)", src: photos.wisteria.src },
            ]}
          />
        </Example>
        <Example id="hover" title="hover: on the frame" code={`hover`}>
          <Picture {...photos.colourStreet} ratio={4 / 5} sizes="33vw" hover />
        </Example>
        <Example
          id="hover-card"
          title="hover on a card: its own scale"
          code={`<Link className="group">…<Picture hover={1.08} />`}
        >
          <Link href="/about" className="group block">
            <Picture
              {...photos.oldTown}
              ratio={4 / 5}
              sizes="33vw"
              hover={1.08}
            />
            <span data-hover-card-title className="block mt-3 text-sm">
              Hover anywhere on the card
            </span>
          </Link>
        </Example>
      </Section>

      <Section
        title="Reveal"
        note="The frame opens from the bottom as it comes on screen, the image settling from a zoom. Inside a page it waits for the page to be revealed."
      >
        <Example id="reveal" title="reveal" code={`reveal`}>
          <Picture {...photos.oldTown} ratio={4 / 5} sizes="33vw" reveal />
        </Example>
        <Example
          id="reveal-parallax"
          title="reveal + parallax"
          code={`reveal parallax`}
        >
          <Picture
            {...photos.colourStreet}
            ratio={4 / 5}
            sizes="33vw"
            reveal
            parallax
          />
        </Example>
      </Section>
    </main>
  );
};

export default PictureLabPage;
