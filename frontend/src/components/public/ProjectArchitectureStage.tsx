"use client";

import { useState } from "react";
import { Cpu, GitBranch, Layers, ArrowRight } from "lucide-react";
import { Project } from "@/types";
import { ProjectCaseSpec, isRealProjectImageUrl } from "@/lib/projectData";

interface ProjectArchitectureStageProps {
  project: Project;
  spec: ProjectCaseSpec;
  imageScale?: number;
  variant?: "showcase" | "case-study";
  architectureLabel?: string;
  architectureHint?: string;
}

/**
 * Displays real uploaded screenshots when available, or an interactive, domain-specific
 * engineering architecture diagram derived strictly from verified project implementation.
 * Never displays fabricated dashboards or misleading "verified" claims.
 */
export function ProjectArchitectureStage({
  project,
  spec,
  imageScale = 1,
  variant = "showcase",
  architectureLabel = "Interactive Architecture Flow",
  architectureHint = "Select a stage to inspect pipeline responsibilities",
}: ProjectArchitectureStageProps) {
  const [selectedNode, setSelectedNode] = useState(0);
  const hasRealImage = isRealProjectImageUrl(project.thumbnail_url);

  if (hasRealImage) {
    return (
      <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden double-bezel-dark bg-zinc-900">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[3px] z-20"
          style={{ backgroundColor: spec.stripe }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.thumbnail_url}
          alt={`${project.title} preview`}
          className="w-full h-full object-cover transition-transform duration-500 ease-out will-change-transform"
          style={{ transform: `scale(${imageScale})` }}
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent" />
      </div>
    );
  }

  const activeNode = spec.nodes[selectedNode] || spec.nodes[0];

  if (variant === "case-study") {
    return (
      <div className="relative rounded-2xl overflow-hidden bg-[#09090B] text-white double-bezel-dark p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ backgroundColor: spec.stripe }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 dark-studio-grid opacity-70"
        />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/10">
          <div className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-widest text-blue-300">
            <Cpu className="w-4 h-4" style={{ color: spec.stripe }} />
            <span>{spec.category} — {architectureLabel}</span>
          </div>
          <span className="text-[11px] font-mono-tech text-zinc-400">
            {architectureHint}
          </span>
        </div>

        {/* Connected horizontal/grid nodes with animated data-flow conduit */}
        <div className="relative z-10 mt-6">
          <svg
            aria-hidden="true"
            viewBox="0 0 800 12"
            preserveAspectRatio="none"
            className="hidden md:block pointer-events-none absolute inset-x-10 top-1/2 -translate-y-1/2 w-[calc(100%-5rem)] h-3 z-0"
          >
            <line
              x1="0"
              y1="6"
              x2="800"
              y2="6"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1.5"
            />
            <line
              x1="0"
              y1="6"
              x2="800"
              y2="6"
              stroke={spec.stripe}
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeLinecap="round"
              className="arch-flow-line"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-3">
            {spec.nodes.map((node, i) => {
              const isActive = i === selectedNode;
              return (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedNode(i)}
                  className={`relative text-left rounded-xl p-4 border backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 ${
                    isActive
                      ? "bg-[#15151C]/95 border-white/35 shadow-lg"
                      : "bg-[#111117]/90 border-white/10 hover:bg-[#171720]/95 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className="text-[10px] font-mono-tech uppercase tracking-wider font-semibold"
                      style={{ color: isActive ? "#93C5FD" : "#A1A1AA" }}
                    >
                      {node.layer}
                    </span>
                    {i < spec.nodes.length - 1 && (
                      <ArrowRight
                        className="hidden md:block w-3.5 h-3.5 transition-transform duration-200"
                        style={{ color: isActive ? spec.stripe : "#71717A" }}
                      />
                    )}
                  </div>
                  <div className="text-sm font-bold text-white leading-snug">{node.title}</div>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {node.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 text-[10px] font-mono-tech rounded bg-black/40 border border-white/10 text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Node Inspection Panel */}
        {activeNode && (
          <div
            key={activeNode.id}
            className="relative z-10 mt-5 rounded-xl bg-white/[0.04] border border-white/12 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 project-stage-in"
          >
            <div>
              <div className="text-[11px] font-mono-tech uppercase tracking-widest text-zinc-400">
                {activeNode.layer} Detail
              </div>
              <div className="text-base font-bold text-white mt-0.5">{activeNode.title}</div>
              <p className="text-sm text-zinc-300 mt-1 leading-relaxed">{activeNode.detail}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {activeNode.tags.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-full text-[11px] font-mono-tech bg-white/[0.07] border border-white/12 text-zinc-200"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="relative w-full rounded-2xl overflow-hidden double-bezel-dark bg-gradient-to-br from-zinc-900 via-[#0E0E13] to-zinc-950 p-5 sm:p-7 flex flex-col justify-between transition-transform duration-500 ease-out"
      style={{ transform: `scale(${imageScale})` }}
    >
      {/* Top domain accent bar */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-[3px] z-20"
        style={{ backgroundColor: spec.stripe }}
      />

      {/* Lightweight architectural blueprint grid & radial tint (no GPU filter blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 88% 12%, ${spec.stripe}26 0%, transparent 52%), linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px)`,
          backgroundSize: "100% 100%, 36px 36px, 36px 36px",
        }}
      />

      {/* Top meta strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/12 text-[10px] sm:text-[11px] font-medium text-zinc-100 whitespace-nowrap">
          <Cpu className="w-3.5 h-3.5 shrink-0" style={{ color: spec.stripe }} />
          <span>{spec.category}</span>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono-tech text-zinc-400 whitespace-nowrap">
          <GitBranch className="w-3 h-3 shrink-0 text-zinc-400" />
          <span>Interactive System Diagram</span>
        </div>
      </div>

      {/* Interactive 4-stage flow nodes */}
      <div className="relative z-10 my-5 space-y-2.5">
        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 400 120"
            preserveAspectRatio="none"
            className="hidden sm:block pointer-events-none absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] z-0 opacity-60"
          >
            <path
              d="M 40 30 L 360 30 L 40 90 L 360 90"
              fill="none"
              stroke={spec.stripe}
              strokeOpacity="0.4"
              strokeWidth="1.5"
              className="arch-flow-line"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {spec.nodes.slice(0, 4).map((node, i) => {
              const isSelected = i === selectedNode;
              return (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={isSelected}
                  suppressHydrationWarning
                  onClick={() => setSelectedNode(i)}
                  className={`group/node text-left rounded-xl p-3 sm:p-3.5 min-h-[82px] border backdrop-blur-xs transition-all duration-200 flex flex-col justify-between ${
                    isSelected
                      ? "bg-[#15151C]/95 border-white/30 shadow-md"
                      : "bg-[#101016]/90 border-white/10 hover:bg-[#171720]/95 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className="text-[10px] font-mono-tech uppercase tracking-wider sm:truncate"
                      style={{ color: isSelected ? "#93C5FD" : "#A1A1AA" }}
                    >
                      {node.layer}
                    </span>
                    <span className="relative flex items-center justify-center w-2 h-2 shrink-0">
                      {isSelected && (
                        <span
                          className="absolute inset-0 rounded-full animate-ping opacity-60"
                          style={{ backgroundColor: spec.stripe }}
                        />
                      )}
                      <span
                        className="relative w-1.5 h-1.5 rounded-full transition-transform group-hover/node:scale-125"
                        style={{ backgroundColor: isSelected ? spec.stripe : "rgba(255,255,255,0.22)" }}
                      />
                    </span>
                  </div>
                  <div className="text-xs sm:text-[13px] font-bold text-white mt-1 leading-snug sm:line-clamp-1">
                    {node.title}
                  </div>
                  <div className="mt-1.5 text-[11px] text-zinc-400 sm:line-clamp-1">
                    {node.tags.slice(0, 2).join(" · ")}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Node Details Bar (min-height prevents layout jitter when tapping nodes) */}
        {activeNode && (
          <div
            key={activeNode.id}
            className="rounded-xl bg-black/45 border border-white/12 px-3.5 py-3 min-h-[76px] project-stage-in"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[10px] font-mono-tech uppercase tracking-widest text-blue-300">
                {activeNode.layer} · {activeNode.title}
              </span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2">{activeNode.detail}</p>
          </div>
        )}
      </div>

      {/* Bottom stack strip (Case study shows full pill strip; showcase avoids duplicating ProjectCard pills) */}
      {variant !== "showcase" && (
        <div className="relative z-10 flex flex-wrap items-center gap-1.5 pt-3.5 border-t border-white/10">
          <Layers className="w-3.5 h-3.5 text-zinc-500 mr-1 shrink-0" />
          {project.technologies?.slice(0, 5).map((tech) => (
            <span
              key={tech.id}
              className="px-2 py-0.5 text-[10px] sm:text-[11px] font-mono-tech rounded-md bg-white/[0.06] border border-white/10 text-zinc-300"
            >
              {tech.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Compact dark schematic card header for /projects archive grid when no real screenshot exists.
 */
export function ProjectCardMiniDiagram({ project, spec }: { project: Project; spec: ProjectCaseSpec }) {
  return (
    <div className="w-full h-full p-5 flex flex-col justify-between bg-gradient-to-br from-zinc-900 via-[#0E0E13] to-zinc-950 text-white relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 dark-studio-grid opacity-80" />
      <div className="relative z-10 flex items-center justify-between gap-2 text-[10px] font-mono-tech text-zinc-300">
        <span className="inline-flex items-center gap-1.5 truncate">
          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: spec.stripe }} />
          {spec.category}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/12 text-[10px] text-zinc-300 shrink-0">
          {spec.nodes.length}-Stage Flow
        </span>
      </div>

      <div className="relative z-10 my-2 transition-transform duration-500 ease-out group-hover/card:scale-[1.03]">
        <svg
          aria-hidden="true"
          viewBox="0 0 300 10"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 w-[calc(100%-2rem)] h-2.5 z-0 opacity-50"
        >
          <line
            x1="0"
            y1="5"
            x2="300"
            y2="5"
            stroke={spec.stripe}
            strokeWidth="1.5"
            className="arch-flow-line"
          />
        </svg>
        <div className="relative z-10 grid grid-cols-3 gap-1.5">
          {spec.nodes.slice(0, 3).map((node) => (
            <div
              key={node.id}
              className="rounded-lg bg-[#111117]/90 border border-white/10 px-2 py-1.5 transition-colors duration-300 group-hover/card:border-white/20"
            >
              <div className="text-[9px] font-mono-tech text-zinc-400 truncate">{node.layer}</div>
              <div className="text-[11px] font-semibold text-zinc-100 truncate mt-0.5">{node.title}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 text-xs text-zinc-400 truncate font-mono-tech">
        {project.slug}
      </div>
    </div>
  );
}
