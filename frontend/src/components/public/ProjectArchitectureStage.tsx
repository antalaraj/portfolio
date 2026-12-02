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

        {/* Connected horizontal/grid nodes */}
        <div className="relative z-10 mt-6 grid grid-cols-1 md:grid-cols-4 gap-3">
          {spec.nodes.map((node, i) => {
            const isActive = i === selectedNode;
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedNode(i)}
                className={`relative text-left rounded-xl p-4 border transition-all duration-200 ${
                  isActive
                    ? "bg-white/[0.1] border-white/35 shadow-lg"
                    : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20"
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
                    <ArrowRight className="hidden md:block w-3.5 h-3.5 text-zinc-500" />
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

        {/* Active Node Inspection Panel */}
        {activeNode && (
          <div className="relative z-10 mt-5 rounded-xl bg-white/[0.04] border border-white/12 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {spec.nodes.slice(0, 4).map((node, i) => {
            const isSelected = i === selectedNode;
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={isSelected}
                suppressHydrationWarning
                onClick={() => setSelectedNode(i)}
                className={`group/node text-left rounded-xl p-3 sm:p-3.5 border transition-all duration-200 ${
                  isSelected
                    ? "bg-white/[0.09] border-white/30 shadow-md"
                    : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="text-[10px] font-mono-tech uppercase tracking-wider sm:truncate"
                    style={{ color: isSelected ? "#93C5FD" : "#A1A1AA" }}
                  >
                    {node.layer}
                  </span>
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0 transition-transform group-hover/node:scale-125"
                    style={{ backgroundColor: isSelected ? spec.stripe : "rgba(255,255,255,0.22)" }}
                  />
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

        {/* Selected Node Details Bar */}
        {activeNode && (
          <div className="rounded-xl bg-black/45 border border-white/12 px-3.5 py-3">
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

      <div className="relative z-10 grid grid-cols-3 gap-1.5 my-2">
        {spec.nodes.slice(0, 3).map((node) => (
          <div
            key={node.id}
            className="rounded-lg bg-white/[0.04] border border-white/10 px-2 py-1.5"
          >
            <div className="text-[9px] font-mono-tech text-zinc-400 truncate">{node.layer}</div>
            <div className="text-[11px] font-semibold text-zinc-100 truncate mt-0.5">{node.title}</div>
          </div>
        ))}
      </div>

      <div className="relative z-10 text-xs text-zinc-400 truncate font-mono-tech">
        {project.slug}
      </div>
    </div>
  );
}
