"use client";

import { useState } from "react";
import {
  Terminal, Code2, FileCode, Database, Cpu, Activity, Layers, LineChart,
  Eye, Binary, BookOpen, Workflow, Share2, Sparkles, MessageSquareCode,
  Server, Zap, HardDrive, Network, Container, GitBranch, Cloud, TerminalSquare, Wrench, LucideIcon,
} from "lucide-react";
import { SkillCategory } from "@/types";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { StaggerReveal } from "@/components/motion/MotionPrimitives";

interface SkillsGridProps {
  categories: SkillCategory[];
  title?: string;
  subtitle?: string;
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
  Container,
  GitBranch,
  Cloud,
  TerminalSquare,
  Brain: Cpu,
};

export function SkillsGrid({
  categories,
  title = "Technical Expertise",
  subtitle = "Technologies, AI frameworks, and infrastructure powering my engineering work.",
}: SkillsGridProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  const filteredCategories =
    selectedSlug === "all" ? categories : categories.filter((c) => c.slug === selectedSlug);

  return (
    <section id="skills" className="py-20 md:py-32 bg-white border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal direction="up" className="max-w-2xl mb-10">
          <span className="label-eyebrow text-blue-600 block mb-3">Technology Ecosystem</span>
          <h2 className="heading-section text-gray-950">{title}</h2>
          <p className="mt-4 text-slate-600 text-base leading-relaxed">{subtitle}</p>
        </ScrollReveal>

        {/* Filter Tabs */}
        {categories.length > 1 && (
          <div className="mb-10 flex gap-2 pb-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => setSelectedSlug("all")}
              className={`px-4 py-2 text-xs font-semibold rounded-full shrink-0 transition-all duration-200 ${
                selectedSlug === "all"
                  ? "bg-gray-950 text-white shadow-xs"
                  : "bg-[#F5F5F7] text-slate-600 hover:bg-gray-200/70 border border-gray-200/80"
              }`}
            >
              All Domains
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                suppressHydrationWarning
                onClick={() => setSelectedSlug(cat.slug)}
                className={`px-4 py-2 text-xs font-semibold rounded-full shrink-0 transition-all duration-200 ${
                  selectedSlug === cat.slug
                    ? "bg-gray-950 text-white shadow-xs"
                    : "bg-[#F5F5F7] text-slate-600 hover:bg-gray-200/70 border border-gray-200/80"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Ecosystem Grid */}
        <StaggerReveal
          key={selectedSlug}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
        >
          {filteredCategories.map((category) => {
            const isDimmed = hoveredCategory !== null && hoveredCategory !== category.id;
            return (
              <div
                key={category.id}
                data-stagger-item
                onMouseEnter={() => setHoveredCategory(category.id)}
                onMouseLeave={() => setHoveredCategory(null)}
                className={`bg-[#FAFAFB] rounded-2xl border p-6 transition-all duration-300 hover-lift ${
                  hoveredCategory === category.id
                    ? "border-blue-300 bg-white shadow-md"
                    : "border-gray-200/80"
                } ${isDimmed ? "opacity-75" : "opacity-100"}`}
              >
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-200/70">
                  <h3 className="text-base font-bold text-gray-900">{category.name}</h3>
                  <span className="text-[11px] font-mono font-medium text-slate-500 bg-white border border-gray-200 px-2.5 py-0.5 rounded-full">
                    {category.skills?.length || 0}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {category.skills?.map((skill) => {
                    const Icon = ICON_MAP[skill.icon_name] || Wrench;
                    return (
                      <span
                        key={skill.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-gray-200/90 text-xs font-medium text-gray-800 hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50/40 transition-colors"
                      >
                        <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{skill.name}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </StaggerReveal>
      </div>
    </section>
  );
}
