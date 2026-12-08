"use client";

import Link from "next/link";

// Types
import type { RouteComponentProps } from "@/transition";

// Imports
import Picture from "@/components/ui/picture";
import { Lines } from "@/components/motion/lines";
import { useReveals } from "@/components/motion/reveals";
import { gsap } from "@/lib/gsap";
import { useStage, useStageGSAP } from "@/transition";
import { PROJECTS, getProject, getNextProject, projectNumber } from "./data";

const ProjectPage = ({ params }: RouteComponentProps) => {
  const project = getProject(params.slug)!;
  const next = getNextProject(project.slug);
  const { scrollTo } = useStage();

  // Intro: the title rises as the hero lands (shared element) or the page
  // lifts in. On first load the hero opens too: nothing flew into it.
  useStageGSAP(
    ({ q, enteredWith }) => {
      const timeline = gsap
        .timeline()
        .from(q("[data-title] [data-line]"), {
          yPercent: 110,
          duration: 1.4,
          stagger: 0.08,
          ease: "expo.out",
        })
        .from(
          q("[data-intro-fade]"),
          { y: 16, opacity: 0, duration: 1.1, stagger: 0.05, ease: "expo.out" },
          0.25,
        );

      if (enteredWith === null) {
        timeline
          .fromTo(
            q("[data-hero-frame]"),
            { clipPath: "inset(0% 0% 100% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.5,
              ease: "expo.inOut",
            },
            0,
          )
          .from(
            q("[data-hero-frame] img"),
            { scale: 1.3, duration: 2, ease: "expo.out" },
            0.2,
          );
      }

      return timeline;
    },
    { intro: true },
  );

  useReveals();

  useStageGSAP(({ q }) => {
    // The hero sinks slower than the page as it scrolls away
    gsap.to(q("[data-hero-drift]"), {
      yPercent: 25,
      ease: "none",
      scrollTrigger: {
        trigger: q("[data-hero]")[0],
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    // The wide image opens out to the edges as it crosses the screen
    gsap.fromTo(
      q("[data-widen]"),
      { clipPath: "inset(0% 12% 0% 12%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        ease: "none",
        scrollTrigger: {
          trigger: q("[data-widen]")[0],
          start: "top bottom",
          end: "center center",
          scrub: true,
        },
      },
    );
  });

  const meta = [
    { label: "Client", value: project.client },
    { label: "Discipline", value: project.discipline },
    { label: "Location", value: project.location },
    { label: "Year", value: String(project.year) },
  ];

  return (
    <main className="bg-paper text-ink">
      {/* Hero: where a card or the previous project's band lands */}
      <section data-hero className="relative h-[86svh] overflow-hidden">
        <div data-hero-drift className="absolute inset-0">
          <div data-hero-frame className="absolute inset-0">
            <Picture
              src={project.hero.src}
              alt={project.hero.alt}
              sizes="100vw"
              preload
              sharedId={`project-${project.slug}`}
              className="absolute inset-0"
            />
          </div>
        </div>
      </section>

      {/* Title */}
      <section className="gutter grid-12 pt-8 md:pt-10 gap-y-8">
        <div className="col-span-12 flex justify-between label">
          <span data-intro-fade>
            ({projectNumber(project.slug)}/
            {String(PROJECTS.length).padStart(2, "0")})
          </span>
          <span data-intro-fade>{project.discipline}</span>
          <span data-intro-fade className="hidden md:block">
            {project.location} — {project.year}
          </span>
        </div>

        <h1
          data-title
          className="display col-span-12 text-[clamp(4rem,13vw,13rem)]"
        >
          <Lines
            lines={project.title.split(" ")}
            lineClassNames={[undefined, "pl-[12vw] italic"]}
          />
        </h1>

        <p
          data-intro-fade
          className="col-span-12 md:col-span-4 md:col-start-9 text-[15px] leading-relaxed"
        >
          {project.summary}
        </p>
      </section>

      {/* Details */}
      <section className="gutter mt-20 md:mt-28">
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-5">
          {meta.map(({ label, value }) => (
            <div key={label}>
              <div data-reveal="rule" className="h-px bg-line" />
              <div data-reveal="fade" className="pt-4 pb-8">
                <dt className="label text-muted">{label}</dt>
                <dd className="mt-3 text-[15px]">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      {/* Story */}
      <section className="gutter grid-12 py-24 md:py-40">
        <p className="label col-span-12 md:col-span-3">(About)</p>
        <p
          data-reveal="lines"
          className="display col-span-12 md:col-span-8 mt-6 md:mt-0 text-[clamp(1.875rem,3.4vw,3.5rem)] leading-[1.05]"
        >
          {project.intro}
        </p>
      </section>

      {/* Gallery: two frames, the second dropped */}
      <section className="gutter grid-12 gap-y-16">
        <Picture
          {...project.gallery[0]}
          ratio={4 / 5}
          sizes="(min-width: 768px) 50vw, 100vw"
          reveal
          parallax
          className="col-span-12 md:col-span-6"
        />
        <div className="col-span-10 col-start-3 md:col-span-4 md:col-start-9 md:mt-[36vh]">
          <Picture
            {...project.gallery[1]}
            ratio={3 / 4}
            sizes="(min-width: 768px) 35vw, 80vw"
            reveal
            parallax
          />
          <p
            data-reveal="fade"
            className="mt-6 text-[15px] leading-relaxed text-muted"
          >
            {project.body}
          </p>
        </div>
      </section>

      {/* Quote */}
      <section className="gutter py-32 md:py-48 text-center">
        <blockquote
          data-reveal="lines"
          className="display mx-auto max-w-[18ch] text-[clamp(2.75rem,6.5vw,6.75rem)] italic"
        >
          &ldquo;{project.quote}&rdquo;
        </blockquote>
        <p data-reveal="fade" className="label mt-8 text-muted">
          — {project.client}
        </p>
      </section>

      {/* Wide: opens to the edges as it scrolls through */}
      <section data-widen className="h-[80svh] relative">
        <Picture
          src={project.hero.src}
          alt=""
          sizes="100vw"
          parallax
          className="absolute inset-0"
        />
      </section>

      {/* Next case: the band's image flies into the next project's hero */}
      <section className="pt-28 md:pt-40 bg-paper">
        <Link href={`/projects/${next.slug}`} className="group block">
          <div className="gutter flex items-end justify-between">
            <p className="label">(Next project)</p>
            <p className="label">{projectNumber(next.slug)}</p>
          </div>
          <h2 className="gutter display mt-6 text-[clamp(3.5rem,10vw,10rem)] group-hover:italic">
            {next.title}
          </h2>
          <div className="mt-8 overflow-hidden">
            <div className="transition-transform duration-[1.2s] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.03]">
              <Picture
                src={next.hero.src}
                alt={next.hero.alt}
                sizes="100vw"
                sharedId={`project-${next.slug}`}
                className="w-full h-[70svh]"
              />
            </div>
          </div>
        </Link>
      </section>

      <footer className="gutter bg-paper py-6 flex justify-between label">
        <Link href="/projects">← All projects</Link>
        <button type="button" onClick={() => scrollTo(0)}>
          Top ↑
        </button>
      </footer>
    </main>
  );
};

export default ProjectPage;
