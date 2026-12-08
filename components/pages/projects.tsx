"use client";

import Link from "next/link";
import { useRef, useState } from "react";

// Imports
import { cn } from "@/utils/cn";
import Picture from "@/components/ui/picture";
import { Lines } from "@/components/motion/lines";
import { Footer } from "@/components/layout/footer";
import { useReveals } from "@/components/motion/reveals";
import { gsap, useGSAP } from "@/lib/gsap";
import { PROJECTS, projectNumber, type Project } from "./data";
import { StagePortal, useStageGSAP, prefersReducedMotion } from "@/transition";

// Grid: alternating frame shapes, the right column dropped
const RATIOS = [4 / 5, 1, 3 / 4, 5 / 4, 4 / 5, 1];

const ProjectsPage = () => {
  useStageGSAP(
    ({ q }) =>
      gsap
        .timeline()
        .from(q("[data-title] [data-line]"), {
          yPercent: 110,
          duration: 1.4,
          stagger: 0.08,
          ease: "expo.out",
        })
        .from(
          q("[data-intro-fade]"),
          { y: 20, opacity: 0, duration: 1.2, stagger: 0.06, ease: "expo.out" },
          0.3,
        ),
    { intro: true },
  );

  useReveals();

  return (
    <main className="bg-paper text-ink">
      <header className="gutter grid-12 pt-28 md:pt-32 pb-16 md:pb-24 items-end gap-y-8">
        <div className="col-span-12 md:col-span-9 flex items-start gap-3">
          <h1 data-title className="display text-[clamp(4.5rem,15vw,15rem)]">
            <Lines lines={["Projects"]} />
          </h1>
          <p data-intro-fade className="label mt-[1.2vw]">
            ({String(PROJECTS.length).padStart(2, "0")})
          </p>
        </div>
        <p
          data-intro-fade
          className="col-span-12 md:col-span-3 text-[15px] leading-relaxed max-w-[22rem]"
        >
          Series, campaigns, books and rooms. Every project starts with a place,
          and most of them with a walk.
        </p>
      </header>

      {/* Grid: each card flies into its project's hero */}
      <section className="gutter">
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-20 md:gap-y-32">
          {PROJECTS.map((project, i) => (
            <li
              key={project.slug}
              className={cn(i % 2 === 1 && "md:mt-[28vh]", "md:px-[4vw]")}
            >
              <ProjectCard project={project} ratio={RATIOS[i]} />
            </li>
          ))}
        </ul>
      </section>

      <ProjectIndex />

      <Footer />
    </main>
  );
};

const ProjectCard = ({
  project,
  ratio,
}: {
  project: Project;
  ratio: number;
}) => (
  <Link href={`/projects/${project.slug}`} className="group block">
    <Picture
      {...project.hero}
      ratio={ratio}
      sizes="(min-width: 768px) 45vw, 100vw"
      sharedId={`project-${project.slug}`}
      reveal
      parallax
    />
    <div data-reveal="fade" className="mt-5 grid grid-cols-[3rem_1fr] gap-y-2">
      <span className="label pt-2">{projectNumber(project.slug)}</span>
      <h2 className="display text-[clamp(2rem,3.2vw,3rem)] group-hover:italic">
        {project.title}
      </h2>
      <p className="col-start-2 text-[15px] text-muted">{project.summary}</p>
      <p className="col-start-2 label text-muted mt-2">
        {project.discipline} — {project.location} — {project.year}
      </p>
    </div>
  </Link>
);

/**
 * The same projects as a list. Hovering a row shows its image following the
 * pointer, rendered in the page's portal slot: above the content, inside the
 * stage, so it leaves with the page.
 */
const ProjectIndex = () => {
  const [active, setActive] = useState<Project | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const moveRef = useRef<{
    x: gsap.QuickToFunc;
    y: gsap.QuickToFunc;
  } | null>(null);

  // The preview follows the pointer, with a little lag
  useGSAP(() => {
    const preview = previewRef.current;
    if (!preview) return;
    const speed = prefersReducedMotion() ? 0.01 : 0.6;
    moveRef.current = {
      x: gsap.quickTo(preview, "x", { duration: speed, ease: "power3" }),
      y: gsap.quickTo(preview, "y", { duration: speed, ease: "power3" }),
    };
  }, [active !== null]);

  // Scale in / out as the pointer enters and leaves the list
  useGSAP(() => {
    if (!previewRef.current) return;
    gsap.to(previewRef.current, {
      scale: active ? 1 : 0,
      autoAlpha: active ? 1 : 0,
      duration: prefersReducedMotion() ? 0 : 0.5,
      ease: "expo.out",
    });
  }, [active]);

  /** Whether the preview is already near the pointer (else it jumps there). */
  const isPlacedRef = useRef(false);

  const onPointerMove = (event: React.PointerEvent) => {
    // Coordinates relative to the stage (the portal slot fills it)
    const stage = listRef.current?.closest("[data-stage]");
    const box = stage?.getBoundingClientRect();
    const x = event.clientX - (box?.left ?? 0);
    const y = event.clientY - (box?.top ?? 0);

    if (!isPlacedRef.current && previewRef.current) {
      gsap.set(previewRef.current, { x, y });
      isPlacedRef.current = true;
    }
    moveRef.current?.x(x);
    moveRef.current?.y(y);
  };

  return (
    <section className="gutter pt-40 md:pt-56 pb-32 md:pb-48">
      <div className="flex justify-between">
        <p className="label">(Index)</p>
        <p className="label text-muted hidden md:block">
          Discipline · Location · Year
        </p>
      </div>

      <ul
        ref={listRef}
        className="mt-8"
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          setActive(null);
          isPlacedRef.current = false;
        }}
      >
        {PROJECTS.map((project) => (
          <li key={project.slug}>
            <div data-reveal="rule" className="h-px bg-line" />
            <Link
              href={`/projects/${project.slug}`}
              onPointerEnter={() => setActive(project)}
              onFocus={() => setActive(project)}
              onBlur={() => setActive(null)}
              data-reveal="fade"
              className="group grid-12 items-baseline py-5"
            >
              <span className="label col-span-2 md:col-span-1">
                {projectNumber(project.slug)}
              </span>
              <span className="display col-span-10 md:col-span-5 text-[clamp(1.75rem,3vw,2.75rem)] transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:translate-x-3 group-hover:italic">
                {project.title}
              </span>
              <span className="label text-muted col-span-4 col-start-3 md:col-span-2 md:col-start-auto">
                {project.discipline}
              </span>
              <span className="label text-muted col-span-4 md:col-span-3">
                {project.location}
              </span>
              <span className="label col-span-2 md:col-span-1 text-right">
                {project.year}
              </span>
            </Link>
          </li>
        ))}
        <li data-reveal="rule" className="h-px bg-line" />
      </ul>

      {/* Hover preview: above the page content, moving with the page */}
      <StagePortal>
        <div
          ref={previewRef}
          aria-hidden
          className="absolute left-0 top-0 w-[min(18vw,16rem)] -ml-[min(9vw,8rem)] -mt-[min(11vw,10rem)] pointer-events-none! invisible"
          style={{ transform: "scale(0)" }}
        >
          {active && (
            <Picture
              key={active.slug}
              {...active.hero}
              ratio={4 / 5}
              sizes="16rem"
            />
          )}
        </div>
      </StagePortal>
    </section>
  );
};

export default ProjectsPage;
