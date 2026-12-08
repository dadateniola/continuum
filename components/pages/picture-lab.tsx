"use client";

// TEMPORARY (phase 4): every Picture variation on one page, to see them and to
// test them (tests/e2e/picture.spec.ts). Removed once Picture is approved.
// Not in the navbar: open /picture-lab.

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

// Imports
import { cn } from "@/utils/cn";
import { PHOTOS } from "@/components/pages/data";
import { useStageGSAP } from "@/transition";
import { Decor, Picture, PictureConfig } from "@/recipes/picture";
import moon from "@/public/images/pexels-tobiandchris-35729089.jpg";
import { gsap } from "@/lib/gsap";

/** A demo photo served after `delay` ms (app/api/picture-lab). */
const slow = (file: string, delay: number, version: number) =>
  `/api/picture-lab?file=${file}&delay=${delay}&v=${version}`;

const FILE = {
  street: "pexels-dawidtkocz-38620015.jpg",
  wisteria: "pexels-lea-claisse-2160105977-36968157.jpg",
  snow: "pexels-ozgomz-849835.jpg",
};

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
      <code className="label text-muted whitespace-pre-wrap">{code}</code>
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
  <section className="gutter py-20 border-t border-line">
    <h2 className="display text-[clamp(2rem,4vw,3.5rem)]">{title}</h2>
    <p className="mt-3 max-w-xl text-muted">{note}</p>
    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-14 items-start">
      {children}
    </div>
  </section>
);

// ?hold=<ms>: a hero served that late holds the first intro (holdIntro).
// Read after hydration (the server has no URL), before the loader lifts.
const noop = () => () => {};
const holdDelay = () =>
  Number(new URLSearchParams(location.search).get("hold")) || 0;

const PictureLabPage = () => {
  // Bumped by "Load again": slow images get a new URL, so they load again
  const [version, setVersion] = useState(0);
  const [ready, setReady] = useState("waiting");
  const hold = useSyncExternalStore(noop, holdDelay, () => 0);

  useStageGSAP(
    ({ q }) =>
      gsap.from(q("[data-lab-title]"), {
        yPercent: 30,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
      }),
    { intro: true },
  );

  return (
    <main className="pt-36 pb-40 bg-background">
      {/* Hero: preloaded, still fades in under its placeholder */}
      <header className="gutter">
        <p className="label">Temporary · Phase 4</p>
        <h1 data-lab-title className="display mt-4 text-[clamp(3rem,8vw,7rem)]">
          Picture lab
        </h1>
        {hold > 0 && (
          // The intro waits for it (up to the section's longer loadTimeout)
          <PictureConfig value={{ loadTimeout: hold + 4000 }}>
            <Example
              id="hold"
              title={`holdIntro: the title's intro waits for this image (served ${hold}ms late)`}
              code={`<Picture … preload holdIntro />`}
              className="mt-10"
            >
              <Picture
                src={slow(FILE.snow, hold, 0)}
                alt=""
                ratio={3}
                sizes="100vw"
                imageProps={{ unoptimized: true }}
                preload
                holdIntro
              />
            </Example>
          </PictureConfig>
        )}
        <Example
          id="hero"
          title="Hero: preload, fades in under its placeholder (never a transparent <img>)"
          code={`<Picture src alt sizes="100vw" preload className="h-[60svh]" />`}
          className="mt-10"
        >
          <Picture
            {...PHOTOS.moon}
            sizes="100vw"
            preload
            className="h-[60svh]"
          />
        </Example>
        <button
          type="button"
          data-lab-reload
          onClick={() => setVersion((v) => v + 1)}
          className="mt-10 label underline"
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
          <Picture {...PHOTOS.wisteria} ratio={4 / 5} sizes="33vw" />
        </Example>
        <Example
          id="ratio-string"
          title="ratio: a string"
          code={`ratio="16/9"`}
        >
          <Picture {...PHOTOS.snowCar} ratio="16/9" sizes="33vw" />
        </Example>
        <Example
          id="ratio-size"
          title="ratio: a CMS size, as is"
          code={`ratio={{ width: 1920, height: 1280 }}`}
        >
          <Picture
            {...PHOTOS.sunStreet}
            ratio={{ width: 1920, height: 1280 }}
            sizes="33vw"
          />
        </Example>
        <Example
          id="ratio-intrinsic"
          title="ratio: intrinsic (a static import's own size)"
          code={`import moon from "…/moon.jpg"\n<Picture src={moon} ratio="intrinsic" />`}
        >
          <Picture src={moon} alt="" ratio="intrinsic" sizes="33vw" />
        </Example>
        <Example
          id="contain"
          title="image: contain, on a tinted frame"
          code={`image={{ fit: "contain" }} className="bg-paper-deep"`}
        >
          <Picture
            {...PHOTOS.wisteria}
            ratio={1}
            sizes="33vw"
            image={{ fit: "contain" }}
            className="bg-paper-deep"
          />
        </Example>
        <Example
          id="position"
          title="image: position (what stays in view when cropped)"
          code={`image={{ position: "50% 0%" }}`}
        >
          <Picture
            {...PHOTOS.wisteria}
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
            <Picture {...PHOTOS.snowCar} fill sizes="33vw" />
            <span className="relative label text-paper">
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
          code={`className="[--picture-placeholder:var(--color-ink-soft)] [--picture-pulse:var(--color-ink)]"`}
        >
          <Picture
            key={`d${version}`}
            src={slow(FILE.street, 2500, version)}
            alt=""
            ratio={4 / 5}
            sizes="33vw"
            imageProps={{ unoptimized: true }}
            className="[--picture-placeholder:var(--color-ink-soft)] [--picture-pulse:var(--color-ink)]"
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
            src={slow("pexels-tobiandchris-35729089.jpg", 2500, version)}
            alt=""
            ratio={16 / 9}
            sizes="33vw"
            imageProps={{ unoptimized: true, blurDataURL: moon.blurDataURL }}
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
          <div className="outline outline-dashed outline-line">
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
            fallbackSrc={PHOTOS.snowCar.src}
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
            {...PHOTOS.coffee}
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
            {...PHOTOS.colourStreet}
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
            {...PHOTOS.oldTown}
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
          <Picture {...PHOTOS.coffee} ratio={3 / 4} sizes="33vw" />
        </Example>
        <Example
          id="decor"
          title="Decor: floats, unclipped, no states, ignores the pointer"
          code={`<Decor src={moon} className="w-40" />\n<Decor … parallax={{ float: -0.08 }} />`}
          className="md:col-span-2"
        >
          <div className="relative h-80 flex items-center justify-around">
            <Decor src={moon} className="w-40" sizes="160px" />
            <Decor
              src={moon}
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
            <Picture {...PHOTOS.sunStreet} ratio={4 / 5} sizes="33vw" />
          </Example>
          <Example
            id="config-off"
            title="A Picture can still opt out"
            code={`parallax={false}`}
          >
            <Picture
              {...PHOTOS.wisteria}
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
            {...PHOTOS.sunStreet}
            sizes="33vw"
            className="aspect-4/5 md:aspect-3/2"
            sources={[
              { media: "(max-width: 767px)", src: PHOTOS.wisteria.src },
            ]}
          />
        </Example>
        <Example id="hover" title="hover: on the frame" code={`hover`}>
          <Picture {...PHOTOS.colourStreet} ratio={4 / 5} sizes="33vw" hover />
        </Example>
        <Example
          id="hover-card"
          title="hover on a card: its own scale"
          code={`<Link className="group">…<Picture hover={1.08} />`}
        >
          <Link href="/projects" className="group block">
            <Picture
              {...PHOTOS.oldTown}
              ratio={4 / 5}
              sizes="33vw"
              hover={1.08}
            />
            <span data-hover-card-title className="block mt-3 label">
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
          <Picture {...PHOTOS.oldTown} ratio={4 / 5} sizes="33vw" reveal />
        </Example>
        <Example
          id="reveal-parallax"
          title="reveal + parallax"
          code={`reveal parallax`}
        >
          <Picture
            {...PHOTOS.colourStreet}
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
