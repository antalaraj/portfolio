"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  CheckCircle2,
  Cpu,
  Workflow,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";
import { Project } from "@/types";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { MagneticButton } from "@/components/ui/MagneticButton";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ProjectShowcaseProps {
  projects: Project[];
  title?: string;
  subtitle?: string;
}

const VERIFIED_PROBLEM_MAP: Record<
  string,
  { problem: string; contribution: string; accent: string; stripe: string }
> = {
  "auramed-ai": {
    problem:
      "Manual wound assessment relies on subjective visual inspection, making consistent area tracking and healing evaluation difficult across visits.",
    contribution:
      "Built the end-to-end prototype pipeline: OpenCV + LAB K-Means wound segmentation, ConvNeXt-Tiny PyTorch classification with Grad-CAM, FastAPI inference service, and React Native / Expo mobile UI.",
    accent: "rgba(59, 130, 246, 0.16)",
    stripe: "#3B82F6",
  },
  "ai-grant-writer-assistant": {
    problem:
      "Identifying relevant grants and structuring compliant proposal drafts from fragmented funding guidelines is time-consuming and error-prone.",
    contribution:
      "Engineered the Flask backend and multi-model Generative AI workflow integrating Groq and Google Gemini APIs with fallback handling and structured proposal generation.",
    accent: "rgba(124, 58, 237, 0.16)",
    stripe: "#7C3AED",
  },
  "board-meeting-decisions-tracker": {
    problem:
      "Long board meeting transcripts and documents bury key decisions, rationale, and action owners inside unstructured text.",
    contribution:
      "Developed the RAG document-intelligence pipeline using ChromaDB vector retrieval, Google Gemini API synthesis, and an interactive Streamlit interface.",
    accent: "rgba(14, 165, 233, 0.16)",
    stripe: "#0EA5E9",
  },
  "ai-fitness-planner": {
    problem:
      "Generic workout templates rarely adapt to individual goals or deliver consolidated workout and nutrition plans in a shareable format.",
    contribution:
      "Built the Flask + JavaScript web application powered by Groq API for personalized workout and nutrition structuring with automated PDF report export.",
    accent: "rgba(16, 185, 129, 0.15)",
    stripe: "#10B981",
  },
  grambazaar: {
    problem:
      "Self Help Groups often lack accessible digital storefronts for managing products, inventory, orders, and direct online commerce.",
    contribution:
      "Architected the Django & Django REST Framework marketplace backend, product/order workflows, responsive Bootstrap storefront, and ML/NLP support components.",
    accent: "rgba(245, 158, 11, 0.14)",
    stripe: "#F59E0B",
  },
  "road-surface-damage-detection": {
    problem:
      "Manual road inspection scales poorly across large road networks, delaying identification of surface cracks and pavement deterioration.",
    contribution:
      "Implemented OpenCV preprocessing, Local Binary Pattern texture feature extraction, Random Forest classification with scikit-learn, and an interactive Streamlit analysis dashboard.",
    accent: "rgba(99, 102, 241, 0.16)",
    stripe: "#6366F1",
  },
};

function isRealImageUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.includes("placehold.co") || trimmed.includes("via.placeholder.com")) return false;
  return true;
}

function parseProjectDetails(project: Project) {
  const full = project.full_description || "";
  const lines = full.split("\n").map((l) => l.trim());

  let section: "none" | "overview" | "features" | "tech" = "none";
  const overviewLines: string[] = [];
  const features: string[] = [];
  const techNotes: string[] = [];

  for (const line of lines) {
    if (/^###\s*overview/i.test(line)) {
      section = "overview";
      continue;
    }
    if (/^###\s*(key features|topics covered)/i.test(line)) {
      section = "features";
      continue;
    }
    if (/^###\s*technical implementation/i.test(line)) {
      section = "tech";
      continue;
    }
    if (/^###/.test(line)) {
      section = "none";
      continue;
    }
    if (!line) continue;

    if (section === "overview") {
      overviewLines.push(line);
    } else if (section === "features" && line.startsWith("-")) {
      features.push(line.replace(/^-\s*/, "").replace(/\.$/, ""));
    } else if (section === "tech" && line.startsWith("-")) {
      techNotes.push(line.replace(/^-\s*/, "").replace(/\.$/, ""));
    }
  }

  const verified = VERIFIED_PROBLEM_MAP[project.slug];

  return {
    overview: overviewLines.join(" ") || project.short_description,
    problem: verified?.problem || project.short_description,
    features: features.slice(0, 4),
    contribution:
      verified?.contribution ||
      (techNotes.length > 0
        ? `Implemented using ${techNotes.slice(0, 4).join(", ")}.`
        : project.short_description),
    accent: verified?.accent || "rgba(59, 130, 246, 0.16)",
    stripe: verified?.stripe || "#3B82F6",
  };
}

/**
 * Architectural preview frame when an actual application screenshot has not been uploaded.
 * Highlights system architecture modules and tech stack clearly without implying a UI screenshot.
 */
function ProjectVisualStage({
  project,
  features,
  imageScale = 1,
  stripe = "#3B82F6",
}: {
  project: Project;
  features: string[];
  imageScale?: number;
  stripe?: string;
}) {
  const hasRealImage = isRealImageUrl(project.thumbnail_url);

  if (hasRealImage) {
    return (
      <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden double-bezel-dark bg-zinc-900">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[3px] z-20"
          style={{ backgroundColor: stripe }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.thumbnail_url}
          alt={`${project.title} application preview`}
          className="w-full h-full object-cover transition-transform duration-500 ease-out will-change-transform"
          style={{ transform: `scale(${imageScale})` }}
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <div
      className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden double-bezel-dark bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-950 p-6 sm:p-8 flex flex-col justify-between transition-transform duration-500 ease-out"
      style={{ transform: `scale(${imageScale})` }}
    >
      {/* Top domain accent bar */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-[3px] z-20"
        style={{ backgroundColor: stripe }}
      />

      {/* Subtle blueprint grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Top bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/8 border border-white/10 text-[10px] sm:text-[11px] font-medium text-zinc-200 whitespace-nowrap">
          <Cpu className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-400 shrink-0" />
          <span>System Architecture</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/[0.04] border border-white/10 text-[10px] font-medium text-zinc-400 whitespace-nowrap">
          <Workflow className="w-3 h-3 text-zinc-400 shrink-0" />
          <span>Technical Blueprint</span>
        </div>
      </div>

      {/* Center product title & key capability nodes */}
      <div className="relative z-10 my-auto py-4">
        <div className="text-xs font-mono uppercase tracking-widest text-blue-400 mb-2">
          {project.slug}
        </div>
        <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          {project.title}
        </div>
        {features.length > 0 && (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {features.slice(0, 4).map((feat, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-xl bg-white/[0.045] border border-white/10 px-3 py-2 text-xs text-zinc-300"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2 leading-snug">{feat}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom stack bar */}
      <div className="relative z-10 flex flex-wrap items-center gap-1.5 pt-4 border-t border-white/10">
        <Layers className="w-3.5 h-3.5 text-zinc-500 mr-1" />
        {project.technologies?.slice(0, 5).map((tech) => (
          <span
            key={tech.id}
            className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-white/[0.06] border border-white/10 text-zinc-300"
          >
            {tech.name}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * CinematicProjectShowcase
 * Desktop: GSAP ScrollTrigger pinned sequence inspired by Apple's Pro Display XDR storytelling,
 * with direct chapter navigation so recruiters can also jump freely.
 * Mobile/Tablet: Clean vertically stacked cards without scroll-jacking.
 */
export function CinematicProjectShowcase({ projects, title, subtitle }: ProjectShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);

  const displayedProjects = projects.slice(0, 6);
  const total = displayedProjects.length;

  const [activeIdx, setActiveIdx] = useState(0);
  const [scrollScale, setScrollScale] = useState(1);

  // Desktop-only GSAP ScrollTrigger pinning
  useEffect(() => {
    const stage = pinStageRef.current;
    if (!stage || total <= 1) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const trigger = ScrollTrigger.create({
        trigger: stage,
        start: "top 64px",
        end: () => `+=${total * 380}`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.4,
        onUpdate: (self) => {
          const raw = self.progress * total;
          const idx = Math.min(total - 1, Math.max(0, Math.floor(raw)));
          const localProgress = raw - idx;
          setActiveIdx(idx);
          // Subtle scroll-linked scale pulse within each segment
          setScrollScale(0.975 + Math.sin(Math.min(1, localProgress) * Math.PI) * 0.025);
        },
      });
      stRef.current = trigger;
    });

    return () => {
      stRef.current = null;
      mm.revert();
    };
  }, [total]);

  const jumpToProject = useCallback(
    (idx: number) => {
      const bounded = Math.max(0, Math.min(total - 1, idx));
      setActiveIdx(bounded);
      const st = stRef.current;
      if (st && typeof window !== "undefined" && window.innerWidth >= 1024) {
        const targetScroll = st.start + ((bounded + 0.18) / total) * (st.end - st.start);
        const lenis = (window as unknown as { __lenis?: { scrollTo: (pos: number, opts: { duration: number }) => void } }).__lenis;
        if (lenis) {
          lenis.scrollTo(targetScroll, { duration: 0.75 });
        } else {
          window.scrollTo({ top: targetScroll, behavior: "smooth" });
        }
      }
    },
    [total]
  );

  const active = displayedProjects[activeIdx] || displayedProjects[0];
  if (!active) return null;

  const activeDetails = parseProjectDetails(active);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="bg-[#09090B] text-white border-y border-white/10 relative"
    >
      {/* Subtle studio ambient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 65% 50% at 68% 45%, ${activeDetails.accent} 0%, transparent 72%)`,
        }}
      />

      {/* Section Intro Header */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-6 lg:pt-20 lg:pb-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <ScrollReveal direction="up">
            <span className="eyebrow-pill-dark">Featured Engineering</span>
            <h2 className="heading-section text-white">{title || "Featured Projects"}</h2>
            <p className="mt-2.5 text-zinc-400 text-sm sm:text-base leading-relaxed max-w-xl">
              {subtitle ||
                "Selected AI, Machine Learning, Generative AI, and Computer Vision applications."}
            </p>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={0.08}>
            <Link
              href="/projects"
              className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              {projects.length > 6 ? `View All ${projects.length} Projects` : "View All Projects"}
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </ScrollReveal>
        </div>
      </div>

      {/* ── Desktop Pinned Cinematic Stage ──────────────────────────────────── */}
      <div ref={pinStageRef} className="hidden lg:block relative z-10">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-4 min-h-[calc(100vh-4.5rem)] flex flex-col justify-center">
          {/* Top Chapter Rail */}
          <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              {displayedProjects.map((proj, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    suppressHydrationWarning
                    onClick={() => jumpToProject(idx)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all duration-300 shrink-0 ${
                      isSelected
                        ? "bg-white text-zinc-950 shadow-sm"
                        : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 border border-white/10"
                    }`}
                  >
                    <span className="font-mono opacity-60 mr-1">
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
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-zinc-300 hover:bg-white/10 disabled:opacity-30 transition-all"
                aria-label="Previous project"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => jumpToProject(activeIdx + 1)}
                disabled={activeIdx === total - 1}
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-zinc-300 hover:bg-white/10 disabled:opacity-30 transition-all"
                aria-label="Next project"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Stage Grid */}
          <div
            key={active.id}
            className="grid grid-cols-12 gap-7 xl:gap-10 items-center"
            style={{ animation: "fadeIn 0.38s cubic-bezier(0.25,0.1,0.25,1)" }}
          >
            {/* Visual Showcase */}
            <div className="col-span-6">
              <ProjectVisualStage
                project={active}
                features={activeDetails.features}
                imageScale={scrollScale}
                stripe={activeDetails.stripe}
              />
            </div>

            {/* Detailed Project Story */}
            <div className="col-span-6 space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-semibold text-blue-400">
                  {String(activeIdx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                </span>
                {active.is_featured && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30">
                    Featured Case Study
                  </span>
                )}
              </div>

              <h3 className="text-2xl xl:text-3xl font-bold text-white tracking-tight leading-tight">
                {active.title}
              </h3>

              {/* Overview */}
              <p className="text-sm text-zinc-300 leading-relaxed">{activeDetails.overview}</p>

              {/* Problem & Contribution */}
              <div className="grid grid-cols-1 gap-2">
                <div className="rounded-xl bg-white/[0.04] border border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-0.5">
                    Problem Solved
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed">{activeDetails.problem}</p>
                </div>

                <div className="rounded-xl bg-white/[0.04] border border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-3">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-0.5">
                    My Contribution
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed">
                    {activeDetails.contribution}
                  </p>
                </div>
              </div>

              {/* Tech Stack */}
              <div className="flex flex-wrap gap-1.5">
                {active.technologies?.map((tech) => (
                  <span
                    key={tech.id}
                    className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-white/[0.07] border border-white/12 text-zinc-200"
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
                    className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 transition-colors shadow-sm"
                  >
                    View Live Demo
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
                    Explore GitHub
                    <ArrowUpRight className="w-3 h-3 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </MagneticButton>
                )}

                <Link
                  href={`/projects/${active.slug}`}
                  className="group inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/8 transition-colors"
                >
                  View Project Details
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile & Tablet Stacked Sequence (No Scroll Pinning) ───────────── */}
      <div className="lg:hidden relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-20 space-y-8">
        {displayedProjects.map((project, idx) => {
          const details = parseProjectDetails(project);
          return (
            <ScrollReveal key={project.id} direction="up" delay={0.04 * idx}>
              <article className="relative rounded-2xl double-bezel-dark bg-zinc-900/75 overflow-hidden">
                <div
                  aria-hidden="true"
                  className="h-[3px] w-full"
                  style={{ backgroundColor: details.stripe }}
                />
                <div className="p-4 sm:p-6 pb-0">
                  <ProjectVisualStage
                    project={project}
                    features={details.features}
                    stripe={details.stripe}
                  />
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-blue-400">
                      {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                    </span>
                    {project.is_featured && (
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30 rounded-full">
                        Featured
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {project.title}
                  </h3>

                  <p className="text-sm text-zinc-300 leading-relaxed">{details.overview}</p>

                  <div className="space-y-2.5 text-xs">
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                        Problem Solved
                      </span>
                      <span className="text-zinc-200 leading-relaxed">{details.problem}</span>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                        My Contribution
                      </span>
                      <span className="text-zinc-200 leading-relaxed">{details.contribution}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies?.slice(0, 6).map((tech) => (
                      <span
                        key={tech.id}
                        className="px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-white/[0.07] border border-white/10 text-zinc-200"
                      >
                        {tech.name}
                      </span>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2.5">
                    {project.live_demo_url && (
                      <a
                        href={project.live_demo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 transition-colors"
                      >
                        Live Demo
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    )}
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/20 bg-white/5 text-white text-xs font-semibold hover:bg-white/10 transition-colors"
                      >
                        <GithubIcon className="w-3.5 h-3.5" />
                        GitHub
                        <ArrowUpRight className="w-3 h-3 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    )}
                    <Link
                      href={`/projects/${project.slug}`}
                      className="group inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors ml-auto"
                    >
                      Details
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </article>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Standard ProjectCard preserved for /projects archive route
 */
export function ProjectCard({ project }: { project: Project }) {
  const details = parseProjectDetails(project);
  const hasRealImage = isRealImageUrl(project.thumbnail_url);

  return (
    <div className="group/card relative bg-white rounded-2xl double-bezel overflow-hidden transition-all duration-300 flex flex-col hover-lift">
      <div
        aria-hidden="true"
        className="h-[3px] w-full shrink-0"
        style={{ backgroundColor: details.stripe }}
      />
      <div className="relative aspect-video w-full bg-slate-900 overflow-hidden border-b border-gray-100">
        {hasRealImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.thumbnail_url}
            alt={project.title}
            className="w-full h-full object-cover img-cinematic group-hover/card:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full p-5 flex flex-col justify-between bg-gradient-to-br from-slate-900 via-zinc-900 to-slate-800 text-white relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-300">
              <span>{project.slug}</span>
              <span className="px-2 py-0.5 rounded-full bg-white/8 border border-white/10 text-[10px]">
                Architecture
              </span>
            </div>
            <div className="relative z-10">
              <div className="text-base font-bold text-white leading-snug">{project.title}</div>
              {details.features[0] && (
                <div className="text-[11px] text-slate-300 mt-1 line-clamp-1">
                  {details.features[0]}
                </div>
              )}
            </div>
          </div>
        )}
        {project.is_featured && (
          <span className="absolute top-3 left-3 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-600 text-white rounded-full shadow">
            Featured
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {project.technologies?.slice(0, 4).map((tech) => (
            <span
              key={tech.id}
              className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-slate-50 border border-gray-200 text-slate-700"
            >
              {tech.name}
            </span>
          ))}
        </div>

        <h3 className="text-base font-bold text-gray-900 mb-2">
          <Link
            href={`/projects/${project.slug}`}
            className="group-hover/card:text-blue-600 transition-colors"
          >
            {project.title}
          </Link>
        </h3>

        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed flex-1">
          {project.short_description}
        </p>

        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
          <Link
            href={`/projects/${project.slug}`}
            className="group inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-700 gap-1"
          >
            View Project Details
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
    </div>
  );
}
