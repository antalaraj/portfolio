"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";
import { Project } from "@/types";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { DEFAULT_SECTION_COPY, strVal } from "@/lib/siteContent";
import {
  DESKTOP_CINEMATIC_MEDIA,
  matchesDesktopCinematic,
  shouldEnableDesktopMotion,
  subscribeDesktopMotionCapability,
} from "@/lib/deviceCapabilities";
import {
  getProjectCaseSpec,
  parseProjectMarkdown,
  isRealProjectImageUrl,
} from "@/lib/projectData";
import {
  ProjectArchitectureStage,
  ProjectCardMiniDiagram,
} from "@/components/public/ProjectArchitectureStage";
import { ProjectTiltCard } from "@/components/public/ProjectTiltCard";

interface ProjectShowcaseProps {
  projects: Project[];
  title?: string;
  subtitle?: string;
  config?: Record<string, unknown>;
}

/**
 * CinematicProjectShowcase
 * Desktop: GSAP ScrollTrigger pinned sequence inspired by Apple's MacBook Pro storytelling,
 * pairing an interactive architecture diagram stage with structured problem/solution/contribution breakdown.
 * Mobile/Tablet: Clean stacked showcase cards without scroll pinning.
 */
export function CinematicProjectShowcase({
  projects,
  title,
  subtitle,
  config = {},
}: ProjectShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const stageScaleRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTriggerType | null>(null);

  const pCopy = DEFAULT_SECTION_COPY.projects;
  const maxDisplay =
    typeof config.max_display === "number" && config.max_display > 0 ? config.max_display : pCopy.max_display;
  const eyebrowText = strVal(config.eyebrow_text, pCopy.eyebrow_text);
  const customViewAll = strVal(config.view_all_label);
  const viewAllLink = strVal(config.view_all_link, pCopy.view_all_link);
  const problemLabel = strVal(config.problem_label, pCopy.problem_label);
  const contributionLabel = strVal(config.contribution_label, pCopy.contribution_label);
  const liveDemoLabel = strVal(config.live_demo_label, pCopy.live_demo_label);
  const githubLabel = strVal(config.github_label, pCopy.github_label);
  const caseStudyLabel = strVal(config.case_study_label, pCopy.case_study_label);
  const mobileLiveLabel = strVal(config.mobile_live_label, pCopy.mobile_live_label);
  const mobileGithubLabel = strVal(config.mobile_github_label, pCopy.mobile_github_label);
  const mobileCaseStudyLabel = strVal(config.mobile_case_study_label, pCopy.mobile_case_study_label);

  const displayedProjects = useMemo(() => projects.slice(0, maxDisplay), [projects, maxDisplay]);
  const enrichedProjects = useMemo(
    () =>
      displayedProjects.map((project) => ({
        project,
        spec: getProjectCaseSpec(project),
        parsed: parseProjectMarkdown(project.full_description || "", project.short_description),
      })),
    [displayedProjects]
  );
  const total = enrichedProjects.length;

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const stage = pinStageRef.current;
    if (!stage || total <= 1) return;

    let isMounted = true;
    let initInFlight = false;
    let delayTimer: number | null = null;
    let revertMm: (() => void) | null = null;
    let refreshFn: (() => void) | null = null;

    const teardownPin = () => {
      if (delayTimer !== null) {
        window.clearTimeout(delayTimer);
        delayTimer = null;
      }
      initInFlight = false;
      stRef.current = null;
      if (stageScaleRef.current) {
        stageScaleRef.current.style.transform = "";
      }
      revertMm?.();
      revertMm = null;
    };

    const initPin = async () => {
      if (!isMounted || initInFlight || revertMm || !shouldEnableDesktopMotion()) {
        return;
      }
      initInFlight = true;
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        initInFlight = false;
        if (!isMounted || !shouldEnableDesktopMotion() || revertMm) return;

        gsap.registerPlugin(ScrollTrigger);
        refreshFn = () => ScrollTrigger.refresh();

        const mm = gsap.matchMedia();
        mm.add(DESKTOP_CINEMATIC_MEDIA, () => {
          const trigger = ScrollTrigger.create({
            trigger: stage,
            start: "top 64px",
            end: () => `+=${total * 380}`,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            scrub: 0.4,
            onUpdate: (self) => {
              const raw = self.progress * total;
              const idx = Math.min(total - 1, Math.max(0, Math.floor(raw)));
              const localProgress = raw - idx;
              const nextScale = 0.982 + Math.sin(Math.min(1, localProgress) * Math.PI) * 0.018;
              if (stageScaleRef.current) {
                stageScaleRef.current.style.transform = `scale(${nextScale.toFixed(4)})`;
              }
              setActiveIdx((prev) => (prev === idx ? prev : idx));
            },
          });
          stRef.current = trigger;
          return () => {
            stRef.current = null;
            if (stageScaleRef.current) {
              stageScaleRef.current.style.transform = "";
            }
          };
        });
        revertMm = () => mm.revert();
        ScrollTrigger.refresh();
      } catch {
        initInFlight = false;
      }
    };

    const scheduleInit = () => {
      if (!shouldEnableDesktopMotion() || revertMm || initInFlight) return;
      if (delayTimer === null) {
        delayTimer = window.setTimeout(() => {
          delayTimer = null;
          void initPin();
        }, 250);
      }
    };

    if (shouldEnableDesktopMotion()) {
      scheduleInit();
    }

    const unsubscribe = subscribeDesktopMotionCapability((enabled) => {
      if (!isMounted) return;
      if (enabled) {
        scheduleInit();
        refreshFn?.();
      } else {
        teardownPin();
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
      teardownPin();
    };
  }, [total]);

  const jumpToProject = useCallback(
    (idx: number) => {
      const bounded = Math.max(0, Math.min(total - 1, idx));
      setActiveIdx(bounded);
      const st = stRef.current;
      if (st && matchesDesktopCinematic()) {
        const targetScroll = st.start + ((bounded + 0.18) / total) * (st.end - st.start);
        const lenis = (
          window as unknown as {
            __lenis?: { scrollTo: (pos: number, opts: { duration: number }) => void };
          }
        ).__lenis;
        if (lenis) {
          lenis.scrollTo(targetScroll, { duration: 0.75 });
        } else {
          window.scrollTo({ top: targetScroll, behavior: "smooth" });
        }
      }
    },
    [total]
  );

  const activeEntry = enrichedProjects[activeIdx] || enrichedProjects[0];
  if (!activeEntry) return null;

  const { project: active, spec: activeSpec, parsed: activeParsed } = activeEntry;

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="bg-[#09090B] text-white border-y border-white/10 relative"
    >
      {/* Dynamic studio ambient wash shifted by active project color */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 65% 50% at 32% 48%, ${activeSpec.accent} 0%, transparent 72%)`,
        }}
      />

      {/* Section Intro Header */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-6 lg:pt-20 lg:pb-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <ScrollReveal direction="up">
            <span className="eyebrow-pill-dark">{eyebrowText}</span>
            <h2 className="heading-section text-white">{title || pCopy.title}</h2>
            <p className="mt-2.5 text-zinc-400 text-sm sm:text-base leading-relaxed max-w-xl">
              {subtitle || pCopy.subtitle}
            </p>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={0.08}>
            <Link
              href={viewAllLink}
              className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              {customViewAll ||
                (projects.length > maxDisplay ? `View All ${projects.length} Projects` : pCopy.view_all_label)}
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </ScrollReveal>
        </div>
      </div>

      {/* ── Desktop Pinned Cinematic Stage ((min-width: 1024px) and (hover: hover) and (pointer: fine)) ── */}
      <div ref={pinStageRef} className="showcase-cinematic-desktop relative z-10">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-4 min-h-[calc(100vh-4.5rem)] flex flex-col justify-center">
          {/* Top Chapter Rail */}
          <div className="relative flex items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              {displayedProjects.map((proj, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => jumpToProject(idx)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all duration-300 shrink-0 active:scale-[0.97] ${
                      isSelected
                        ? "bg-white text-zinc-950 shadow-sm"
                        : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 border border-white/10"
                    }`}
                  >
                    <span className="font-mono-tech opacity-60 mr-1">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {proj.title}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => jumpToProject(activeIdx - 1)}
                disabled={activeIdx === 0}
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-zinc-300 hover:bg-white/10 disabled:opacity-30 transition-all active:scale-95"
                aria-label="Previous project"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => jumpToProject(activeIdx + 1)}
                disabled={activeIdx === total - 1}
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-zinc-300 hover:bg-white/10 disabled:opacity-30 transition-all active:scale-95"
                aria-label="Next project"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Chapter Progress Track */}
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10 overflow-hidden"
            >
              <div
                className="h-full transition-all duration-500 ease-out"
                style={{
                  width: `${((activeIdx + 1) / Math.max(total, 1)) * 100}%`,
                  backgroundColor: activeSpec.stripe,
                }}
              />
            </div>
          </div>

          {/* Main Stage Grid */}
          <div
            key={active.id}
            className="grid grid-cols-12 gap-7 xl:gap-10 items-center project-stage-in"
          >
            {/* Interactive Visual / Architecture Stage */}
            <div className="col-span-6">
              <div ref={stageScaleRef} className="transition-transform duration-150 ease-out will-change-transform">
                <ProjectArchitectureStage
                  project={active}
                  spec={activeSpec}
                  variant="showcase"
                />
              </div>
            </div>

            {/* Detailed Engineering Narrative */}
            <div className="col-span-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-mono-tech font-semibold text-blue-400">
                  {String(activeIdx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                </span>
                <span className="text-zinc-600" aria-hidden="true">
                  /
                </span>
                <span className="text-xs font-mono-tech uppercase tracking-wider text-zinc-300">
                  {activeSpec.category}
                </span>
              </div>

              <h3 className="text-2xl xl:text-3xl font-bold text-white tracking-tight leading-tight">
                {active.title}
              </h3>

              <p className="text-sm text-zinc-300 leading-relaxed">
                {activeParsed.overview[0] || active.short_description}
              </p>

              {/* Problem, Solution Architecture & Contribution */}
              <div className="grid grid-cols-1 gap-2">
                <div className="rounded-xl bg-white/[0.035] border border-white/10 p-3">
                  <div className="text-[10px] font-mono-tech font-bold uppercase tracking-widest text-zinc-400 mb-0.5">
                    {problemLabel}
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed">{activeSpec.problem}</p>
                </div>

                <div className="rounded-xl bg-white/[0.035] border border-white/10 p-3">
                  <div className="text-[10px] font-mono-tech font-bold uppercase tracking-widest text-zinc-400 mb-0.5">
                    {contributionLabel}
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed">{activeSpec.contribution}</p>
                </div>
              </div>

              {/* Evidence-backed highlight where available */}
              {activeSpec.outcomes[0] && (
                <div className="flex items-start gap-2 text-xs text-blue-200/90 pt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                  <span>{activeSpec.outcomes[0]}</span>
                </div>
              )}

              {/* Tech Stack */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {active.technologies?.map((tech) => (
                  <span
                    key={tech.id}
                    className="px-2.5 py-0.5 text-[11px] font-mono-tech rounded-full bg-white/[0.06] border border-white/12 text-zinc-200"
                  >
                    {tech.name}
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {active.live_demo_url && (
                  <MagneticButton
                    href={active.live_demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 transition-colors shadow-sm"
                  >
                    {liveDemoLabel}
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </MagneticButton>
                )}

                {active.github_url && (
                  <MagneticButton
                    href={active.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/20 bg-white/5 text-white text-xs font-semibold hover:bg-white/12 transition-colors"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                    {githubLabel}
                    <ArrowUpRight className="w-3 h-3 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </MagneticButton>
                )}

                <Link
                  href={`/projects/${active.slug}`}
                  className="group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/8 transition-colors"
                >
                  {caseStudyLabel}
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile & Tablet Stacked Sequence (Natural Touch Scrolling) ───── */}
      <div className="showcase-stacked-touch relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-6 md:space-y-8">
        {enrichedProjects.map(({ project, spec, parsed }, idx) => (
          <article
            key={project.id}
            className="relative rounded-2xl double-bezel-dark bg-zinc-900/80 overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="h-[3px] w-full"
              style={{ backgroundColor: spec.stripe }}
            />
            <div className="p-4 sm:p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-7 items-center">
              <div className="lg:col-span-6">
                <ProjectArchitectureStage project={project} spec={spec} variant="showcase" />
              </div>

              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono-tech font-semibold text-blue-400">
                    {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                  </span>
                  <span className="text-[11px] font-mono-tech text-zinc-400 text-right">
                    {spec.category}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                  {project.title}
                </h3>

                <p className="text-sm text-zinc-300 leading-relaxed">
                  {parsed.overview[0] || project.short_description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-2.5 text-xs">
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                    <span className="block text-[10px] font-mono-tech font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      {problemLabel}
                    </span>
                    <span className="text-zinc-200 leading-relaxed block">{spec.problem}</span>
                  </div>
                  <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
                    <span className="block text-[10px] font-mono-tech font-bold uppercase tracking-wider text-zinc-400 mb-1">
                      {contributionLabel}
                    </span>
                    <span className="text-zinc-200 leading-relaxed block">{spec.contribution}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {project.technologies?.slice(0, 6).map((tech) => (
                    <span
                      key={tech.id}
                      className="px-2.5 py-0.5 text-[11px] font-mono-tech rounded-full bg-white/[0.07] border border-white/10 text-zinc-200"
                    >
                      {tech.name}
                    </span>
                  ))}
                </div>

                <div className="pt-3.5 border-t border-white/10 flex flex-wrap items-center gap-2.5">
                  {project.live_demo_url && (
                    <a
                      href={project.live_demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center justify-center gap-1.5 px-4 min-h-[40px] rounded-full bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 transition-colors"
                    >
                      {mobileLiveLabel}
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center justify-center gap-1.5 px-4 min-h-[40px] rounded-full border border-white/20 bg-white/5 text-white text-xs font-semibold hover:bg-white/10 transition-colors"
                    >
                      <GithubIcon className="w-3.5 h-3.5" />
                      {mobileGithubLabel}
                      <ArrowUpRight className="w-3 h-3 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  )}
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group inline-flex items-center gap-1 px-3 min-h-[40px] text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors sm:ml-auto"
                  >
                    {mobileCaseStudyLabel}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/**
 * Standard ProjectCard preserved and elevated for /projects archive route
 */
export function ProjectCard({ project }: { project: Project }) {
  const spec = getProjectCaseSpec(project);
  const hasRealImage = isRealProjectImageUrl(project.thumbnail_url);

  return (
    <ProjectTiltCard className="group/card relative bg-white rounded-2xl double-bezel overflow-hidden transition-shadow duration-300 flex flex-col hover:shadow-[0_18px_40px_rgba(15,23,42,0.1)]">
      <div
        aria-hidden="true"
        className="h-[3px] w-full shrink-0"
        style={{ backgroundColor: spec.stripe }}
      />
      <div className="relative aspect-video w-full bg-zinc-900 overflow-hidden border-b border-gray-100">
        {hasRealImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.thumbnail_url}
            alt={project.title}
            className="w-full h-full object-cover img-cinematic group-hover/card:scale-105"
            loading="lazy"
          />
        ) : (
          <ProjectCardMiniDiagram project={project} spec={spec} />
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-500 truncate">
            {spec.category}
          </span>
          {project.is_featured && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/80 rounded-full shrink-0">
              Featured
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-gray-900 mb-2">
          <Link
            href={`/projects/${project.slug}`}
            className="group-hover/card:text-blue-600 transition-colors"
          >
            {project.title}
          </Link>
        </h3>

        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4 flex-1">
          {project.short_description}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {project.technologies?.slice(0, 4).map((tech) => (
            <span
              key={tech.id}
              className="px-2 py-0.5 text-[11px] font-mono-tech rounded-full bg-slate-50 border border-gray-200 text-slate-700"
            >
              {tech.name}
            </span>
          ))}
        </div>

        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
          <Link
            href={`/projects/${project.slug}`}
            className="group inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-700 gap-1"
          >
            Read Case Study
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>

          <div className="flex items-center gap-1.5">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-1.5 text-slate-500 hover:text-gray-900 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="Explore GitHub"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
            )}
            {project.live_demo_url && (
              <a
                href={project.live_demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="View Live Demo"
              >
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </ProjectTiltCard>
  );
}
