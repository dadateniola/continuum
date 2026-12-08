"use client";

import Link from "next/link";

// Imports
import { cn } from "@/utils/cn";
import { Picture } from "@/recipes/picture";
import { Lines } from "@/components/motion/lines";
import { Footer } from "@/components/layout/footer";
import { useReveals } from "@/recipes/scroll-reveals/reveals";
import { gsap } from "@/lib/gsap";
import { useStageGSAP } from "@/transition";
import { PHOTOS, PROJECTS, STUDIO, getProject, projectNumber } from "./data";

// Selected work: which projects, and how each card sits on the grid
const FEATURED = [
  {
    slug: "cobbled-hours",
    ratio: 4 / 5,
    className: "col-span-12 md:col-span-7",
  },
  {
    slug: "wisteria-season",
    ratio: 3 / 4,
    className:
      "col-span-10 col-start-3 md:col-span-4 md:col-start-9 md:mt-[40vh]",
  },
  {
    slug: "red-line",
    ratio: 5 / 4,
    className: "col-span-12 md:col-span-6 md:col-start-2 md:-mt-[10vh]",
  },
  {
    slug: "station-exit",
    ratio: 3 / 4,
    className: "col-span-10 md:col-span-4 md:col-start-9 md:mt-[24vh]",
  },
];

// Field notes: the pinned horizontal strip
const NOTES = [
  PHOTOS.sunStreet,
  PHOTOS.coffee,
  PHOTOS.snowCar,
  PHOTOS.colourStreet,
  PHOTOS.painting,
  PHOTOS.station,
];

const SERVICES = [
  { title: "Editorial", text: "Series and essays for magazines and journals." },
  { title: "Campaigns", text: "Launches built around a single, patient idea." },
  {
    title: "Art direction",
    text: "Sets, casting and light, on our shoots or yours.",
  },
  {
    title: "Books & exhibitions",
    text: "Sequencing, print and hanging, start to finish.",
  },
];

const HomePage = () => {
  // Intro: the headline rises line by line as the hero image opens
  useStageGSAP(
    ({ q }) =>
      gsap
        .timeline()
        .from(q("[data-hero] [data-line]"), {
          yPercent: 110,
          duration: 1.5,
          stagger: 0.09,
          ease: "expo.out",
        })
        .from(
          q("[data-hero-fade]"),
          { y: 20, opacity: 0, duration: 1.2, stagger: 0.06, ease: "expo.out" },
          0.35,
        )
        .fromTo(
          q("[data-hero-image]"),
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" },
          0.15,
        )
        .from(
          q("[data-hero-image] img"),
          { scale: 1.35, duration: 2.2, ease: "expo.out" },
          0.35,
        ),
    { intro: true },
  );

  // Scroll reveals marked in the markup
  useReveals();

  // Scroll-driven pieces specific to this page
  useStageGSAP(({ q }) => {
    // The hero image sinks behind the page as it scrolls away
    gsap.to(q("[data-hero-drift]"), {
      yPercent: 18,
      ease: "none",
      scrollTrigger: {
        trigger: q("[data-hero]")[0],
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    // Field notes: pinned while the strip slides across
    const section = q("[data-notes]")[0];
    const track = q("[data-notes-track]")[0];
    const distance = () => track.scrollWidth - window.innerWidth;

    gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const counter = q("[data-notes-count]")[0];
          const index = Math.min(
            NOTES.length,
            Math.floor(self.progress * NOTES.length) + 1,
          );
          counter.textContent = String(index).padStart(2, "0");
        },
      },
    });
  });

  return (
    <main className="bg-paper text-ink">
      {/* Hero */}
      <section data-hero className="gutter relative pt-28 md:pt-32">
        <div className="flex justify-between gap-6">
          <p data-hero-fade className="label">
            (01) Studio
          </p>
          <p data-hero-fade className="label text-right">
            Lagos — worldwide
            <br />
            Since 2014
          </p>
        </div>

        <h1 className="display mt-10 md:mt-6 text-[clamp(4.5rem,17vw,17rem)]">
          <span className="sr-only">
            {STUDIO.name}, {STUDIO.tagline}:{" "}
          </span>
          <Lines
            lines={["Light,", <em key="kept">kept</em>, "still."]}
            lineClassNames={[undefined, "pl-[16vw]", "text-right"]}
          />
        </h1>

        <p
          data-hero-fade
          className="md:absolute md:left-8 md:bottom-[calc(min(42vw,58svh)+3rem)] mt-8 md:mt-0 max-w-[22rem] text-[15px] leading-relaxed"
        >
          {STUDIO.name} photographs places at the hour they&rsquo;re least
          looked at, then builds quiet campaigns, books and rooms around them.
        </p>

        <div className="mt-10 md:mt-14 -mx-5 md:-mx-8 overflow-hidden">
          {/* Scrolling drifts the wrapper; the intro opens the frame */}
          <div data-hero-drift>
            <div data-hero-image>
              <Picture
                {...PHOTOS.moon}
                sizes="100vw"
                preload
                className="w-full h-[min(42vw,58svh)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Approach: words light up as they scroll through */}
      <section className="gutter grid-12 py-32 md:py-48">
        <p className="label col-span-12 md:col-span-3">(02) Approach</p>
        <p
          data-reveal="words"
          className="display col-span-12 md:col-span-9 mt-6 md:mt-0 text-[clamp(2.25rem,4.6vw,4.75rem)] leading-[1]"
        >
          We arrive before the light does and leave after it goes. Most of the
          work is waiting; the rest is knowing which minute to keep.
        </p>
      </section>

      {/* Selected work: each card flies into its project's hero */}
      <section className="gutter pb-32 md:pb-48">
        <div className="flex items-end justify-between border-t border-line pt-4">
          <p className="label">(03) Selected work</p>
          <Link href="/projects" className="label group">
            All projects ({String(PROJECTS.length).padStart(2, "0")}){" "}
            <span className="inline-block transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        <ul className="grid-12 mt-12 md:mt-20 gap-y-20">
          {FEATURED.map(({ slug, ratio, className }) => {
            const project = getProject(slug)!;

            return (
              <li key={slug} className={className}>
                <Link href={`/projects/${slug}`} className="group block">
                  <Picture
                    {...project.hero}
                    ratio={ratio}
                    sizes="(min-width: 768px) 55vw, 100vw"
                    shared={`project-${slug}`}
                    reveal
                    parallax
                  />
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <h3 className="display text-[clamp(1.75rem,2.6vw,2.5rem)]">
                      <span className="label mr-3 align-middle">
                        {projectNumber(slug)}
                      </span>
                      <span className="group-hover:italic">
                        {project.title}
                      </span>
                    </h3>
                    <p className="label text-muted shrink-0">
                      {project.discipline} — {project.year}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Field notes: pinned, the strip slides sideways as you scroll */}
      <section
        data-notes
        className="relative h-svh overflow-hidden bg-paper-deep flex flex-col justify-center"
      >
        <div className="gutter absolute top-24 md:top-28 inset-x-0 flex justify-between">
          <p className="label">(04) Field notes</p>
          <p className="label tabular-nums">
            <span data-notes-count>01</span> /{" "}
            {String(NOTES.length).padStart(2, "0")}
          </p>
        </div>

        <div
          data-notes-track
          className="gutter flex items-center gap-5 md:gap-8 w-max"
        >
          <p className="display w-[min(26rem,70vw)] shrink-0 text-[clamp(2.5rem,4.4vw,4.5rem)]">
            Between commissions, <em>we keep walking.</em>
          </p>
          {NOTES.map((photo, i) => (
            <Picture
              key={photo.src}
              {...photo}
              sizes="40vw"
              className={cn(
                "shrink-0 h-[52svh]",
                i % 2 === 1 && "h-[38svh] self-end mb-[7svh]",
              )}
              ratio={photo.ratio}
            />
          ))}
        </div>
      </section>

      {/* What we do */}
      <section className="gutter py-32 md:py-48">
        <p className="label">(05) What we do</p>
        <ul className="mt-10 md:mt-16">
          {SERVICES.map(({ title, text }, i) => (
            <li key={title} className="group relative">
              <div data-reveal="rule" className="h-px bg-line" />
              <div
                data-reveal="fade"
                className="grid-12 items-baseline py-6 md:py-8"
              >
                <span className="label col-span-2 md:col-span-1">0{i + 1}</span>
                <h3 className="display col-span-10 md:col-span-6 text-[clamp(2.25rem,5vw,5rem)] transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:translate-x-4 group-hover:italic">
                  {title}
                </h3>
                <p className="col-span-10 col-start-3 md:col-span-4 md:col-start-9 mt-2 md:mt-0 text-[15px] leading-relaxed text-muted">
                  {text}
                </p>
              </div>
            </li>
          ))}
          <li data-reveal="rule" className="h-px bg-line" />
        </ul>
      </section>

      <Footer />
    </main>
  );
};

export default HomePage;
