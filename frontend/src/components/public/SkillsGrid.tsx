import {
  Terminal,
  Code2,
  FileCode,
  Database,
  Cpu,
  Activity,
  Layers,
  LineChart,
  Eye,
  Binary,
  BookOpen,
  Workflow,
  Share2,
  Sparkles,
  MessageSquareCode,
  Server,
  Zap,
  HardDrive,
  Network,
  GitBranch,
  Cloud,
  Wrench,
  LucideIcon,
} from "lucide-react";
import { SkillCategory } from "@/types";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SkillsInteractiveShell } from "@/components/public/SkillsInteractiveShell";
import { DEFAULT_SECTION_COPY, strVal } from "@/lib/siteContent";

interface SkillsGridProps {
  categories: SkillCategory[];
  title?: string;
  subtitle?: string;
  config?: Record<string, unknown>;
}

const ICON_MAP: Record<string, LucideIcon> = {
  Terminal,
  Code: Code2,
  Code2,
  FileCode,
  Database,
  Cpu,
  Activity,
  Layers,
  LineChart,
  ChartNoAxesCombined: LineChart,
  ChartBar: LineChart,
  ChartLine: LineChart,
  Eye,
  Scan: Eye,
  Image: Eye,
  Binary,
  BookOpen,
  Notebook: BookOpen,
  Workflow,
  Share2,
  Sparkles,
  MessageSquare: MessageSquareCode,
  MessageSquareCode,
  Server,
  Zap,
  HardDrive,
  Network,
  GitBranch,
  Cloud,
  Brain: Cpu,
};

const DOMAIN_CONTEXT: Record<string, { role: string; summary: string }> = {
  languages: {
    role: "Core Languages",
    summary: "Typed application logic, database querying, and automation pipelines across Python, SQL, JS, and TypeScript.",
  },
  "generative-agentic-ai": {
    role: "LLM & Agent Systems",
    summary: "Tool-calling assistants, cyclic LangGraph state orchestration, multi-provider inference, and vector RAG.",
  },
  "data-science-ml": {
    role: "Modeling & Analytics",
    summary: "Statistical analysis, exploratory modeling, supervised algorithms, and deep learning architectures.",
  },
  "computer-vision-deep-learning": {
    role: "Vision & Explainability",
    summary: "Medical segmentation, surface inspection, LAB clustering, ConvNeXt transfer learning, and Grad-CAM heatmaps.",
  },
  "backend-development": {
    role: "APIs & Interfaces",
    summary: "Full-stack interfaces and REST services built with Next.js, React, Django, FastAPI, and Flask.",
  },
  "databases-cloud-tools": {
    role: "Storage & Deployment",
    summary: "Relational schemas, vector stores, transactional mail delivery, version control, and cloud deployments.",
  },
};

function getDomainMeta(category: SkillCategory) {
  const key = category.slug?.toLowerCase() || "";
  const fallback =
    DOMAIN_CONTEXT[key] ||
    (() => {
      const lower = category.name.toLowerCase();
      if (lower.includes("gen") || lower.includes("agent")) return DOMAIN_CONTEXT["generative-agentic-ai"];
      if (lower.includes("vision")) return DOMAIN_CONTEXT["computer-vision-deep-learning"];
      if (lower.includes("data") && lower.includes("machine")) return DOMAIN_CONTEXT["data-science-ml"];
      if (lower.includes("backend") || lower.includes("app")) return DOMAIN_CONTEXT["backend-development"];
      if (lower.includes("database") || lower.includes("cloud") || lower.includes("infra"))
        return DOMAIN_CONTEXT["databases-cloud-tools"];
      return DOMAIN_CONTEXT.languages;
    })();
  return {
    role: category.role_label?.trim() || fallback.role,
    summary: category.description?.trim() || fallback.summary,
  };
}

export function SkillsGrid({
  categories,
  title = DEFAULT_SECTION_COPY.skills.title,
  subtitle = DEFAULT_SECTION_COPY.skills.subtitle,
  config = {},
}: SkillsGridProps) {
  const eyebrowText = strVal(config.eyebrow_text, DEFAULT_SECTION_COPY.skills.eyebrow_text);
  const allDomainsLabel = strVal(config.all_domains_label, DEFAULT_SECTION_COPY.skills.all_domains_label);
  const domainsLabel = strVal(config.domains_label, DEFAULT_SECTION_COPY.skills.domains_label);
  const toolsLabel = strVal(config.tools_label, DEFAULT_SECTION_COPY.skills.tools_label);

  const domainSlots = categories.map((category, idx) => {
    const meta = getDomainMeta(category);
    return {
      id: category.id,
      slug: category.slug,
      name: category.name,
      node: (
        <div
          key={category.id}
          data-stagger-item
          className="py-6 sm:py-7 px-3 sm:px-5 -mx-3 sm:-mx-5 rounded-2xl grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start transition-colors duration-200 hover:bg-[#F5F5F7]/85"
        >
          {/* Left: Domain Index, Title & Applied Purpose */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5 text-[11px] font-mono-tech uppercase tracking-wider text-blue-600 mb-1.5">
              <span>{String(idx + 1).padStart(2, "0")}</span>
              <span className="text-slate-300">/</span>
              <span>{meta.role}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-950 tracking-tight">
              {category.name}
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
              {meta.summary}
            </p>
          </div>

          {/* Right: Server-Rendered Capabilities Strip */}
          <div className="lg:col-span-7 flex flex-wrap gap-2 items-center pt-0.5">
            {category.skills?.map((skill) => {
              const Icon = ICON_MAP[skill.icon_name] || Wrench;
              return (
                <span
                  key={skill.id}
                  className="group/skill inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-gray-200/90 text-xs font-medium text-gray-800 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50/40 hover:shadow-sm"
                >
                  <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0 transition-transform duration-200 group-hover/skill:scale-110 group-hover/skill:-rotate-6" />
                  <span>{skill.name}</span>
                  {typeof skill.proficiency === "number" && skill.proficiency > 0 && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-blue-500/50 group-hover/skill:bg-blue-600 group-hover/skill:scale-125 transition-all duration-200"
                      aria-hidden="true"
                    />
                  )}
                </span>
              );
            })}
          </div>
        </div>
      ),
    };
  });

  return (
    <section id="skills" className="below-fold-auto py-20 md:py-28 bg-white border-b border-gray-100 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <ScrollReveal direction="up" className="max-w-2xl">
            <span className="eyebrow-pill">{eyebrowText}</span>
            <h2 className="heading-section text-gray-950">{title}</h2>
            <p className="mt-3 text-slate-600 text-base leading-relaxed">{subtitle}</p>
          </ScrollReveal>

          {categories.length > 0 && (
            <div className="text-xs font-mono-tech text-slate-500 shrink-0">
              {categories.length} {domainsLabel} ·{" "}
              {categories.reduce((acc, c) => acc + (c.skills?.length || 0), 0)} {toolsLabel}
            </div>
          )}
        </div>

        <SkillsInteractiveShell domains={domainSlots} allDomainsLabel={allDomainsLabel} />
      </div>
    </section>
  );
}
