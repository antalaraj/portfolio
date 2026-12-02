"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Project } from "@/types";
import { classifyProjectDomain } from "@/lib/projectData";
import { ProjectCard } from "@/components/public/ProjectCard";
import { resolveSiteUiContent, SiteUiContent } from "@/lib/siteContent";

type DomainFilter = "all" | "genai-agents" | "computer-vision" | "ml-data" | "fullstack";

export function ProjectsArchiveClient({
  projects,
  uiContent,
}: {
  projects: Project[];
  uiContent?: Partial<SiteUiContent> | Record<string, unknown>;
}) {
  const [filter, setFilter] = useState<DomainFilter>("all");
  const ui = resolveSiteUiContent(uiContent);

  const filterOptions: { id: DomainFilter; label: string }[] = [
    { id: "all", label: ui.archive_filter_all_label },
    { id: "genai-agents", label: ui.archive_filter_genai_label },
    { id: "computer-vision", label: ui.archive_filter_cv_label },
    { id: "ml-data", label: ui.archive_filter_ml_label },
    { id: "fullstack", label: ui.archive_filter_fullstack_label },
  ];

  const filtered =
    filter === "all"
      ? projects
      : projects.filter((p) => classifyProjectDomain(p) === filter);

  const countByDomain = (id: DomainFilter) =>
    id === "all"
      ? projects.length
      : projects.filter((p) => classifyProjectDomain(p) === id).length;

  return (
    <div>
      {/* Domain Filter Strip */}
      <div className="mb-8 flex gap-2 pb-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {filterOptions.map((opt) => {
          const count = countByDomain(opt.id);
          if (opt.id !== "all" && count === 0) return null;
          const isActive = filter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              suppressHydrationWarning
              aria-pressed={isActive}
              onClick={() => setFilter(opt.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full shrink-0 transition-all duration-200 ${
                isActive
                  ? "bg-gray-950 text-white shadow-xs"
                  : "bg-[#F5F5F7] text-slate-700 hover:bg-gray-200/80 border border-gray-200/80"
              }`}
            >
              <span>{opt.label}</span>
              <span
                className={`text-[10px] font-mono-tech px-1.5 py-0.5 rounded-full ${
                  isActive ? "bg-white/15 text-white" : "bg-white text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="p-12 text-center border border-gray-200 rounded-2xl bg-[#FAFAFB]">
          <Sparkles className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <div className="text-sm font-semibold text-gray-900">
            {ui.archive_empty_title}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {ui.archive_empty_subtitle}
          </div>
        </div>
      )}
    </div>
  );
}
