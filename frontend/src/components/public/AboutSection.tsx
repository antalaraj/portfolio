"use client";

import { Bot, Cpu, Server, LineChart, Brain, Workflow, CheckCircle2, GraduationCap, Zap, LucideIcon } from "lucide-react";
import { Profile, PageSection } from "@/types";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { TextReveal, ParallaxImage, StaggerReveal } from "@/components/motion/MotionPrimitives";

const ICON_MAP: Record<string, LucideIcon> = {
  Bot,
  Cpu,
  Server,
  LineChart,
  Brain,
  Workflow,
  CheckCircle2,
  GraduationCap,
  Zap,
};

function getIcon(name?: string): LucideIcon {
  if (!name) return Bot;
  return ICON_MAP[name] || Bot;
}

interface StatItem {
  value: string;
  label: string;
}

interface HighlightItem {
  icon?: string;
  title: string;
  desc: string;
}

interface AboutSectionProps {
  profile?: Profile;
  section?: PageSection;
  config?: Record<string, unknown>;
}

const str = (val: unknown): string => (typeof val === "string" ? val : "");

export function AboutSection({ section, config = {} }: AboutSectionProps) {
  const badge = str(config.badge_text) || section?.title || "About Me";
  const headline =
    str(config.headline) ||
    section?.subtitle ||
    "Building practical, intelligent AI systems with modern LLMs, computer vision, and robust engineering.";

  const p1 =
    str(config.bio_paragraph_1) ||
    "I am Raj Antala, a postgraduate student pursuing a PGDM in Artificial Intelligence and Data Science at Adani Institute of Digital Technology Management (AIDTM), having completed my Bachelor of Computer Applications (BCA) from LJ University, Ahmedabad.";

  const p2 =
    str(config.bio_paragraph_2) ||
    "During my AI Engineer internship at OpenSpectrum AI Private Limited, I contributed to Luma Assistant, Google Gemini API integration, AI-powered ERP capabilities, AWS SES integration, and smart glasses AI functionality. Across my projects, I focus on Generative AI, Agentic AI, computer vision, and reliable deployment.";

  const p3 =
    str(config.bio_paragraph_3) ||
    str(config.core_philosophy) ||
    "Focused on practical AI engineering, reproducible evaluation, and building intelligent systems that solve real-world problems.";

  const stats: StatItem[] =
    Array.isArray(config.stats) && config.stats.length > 0
      ? (config.stats as StatItem[])
      : [
          { value: "AIDTM", label: "PGDM in AI & Data Science" },
          { value: "LJ University", label: "Completed BCA" },
          { value: "OpenSpectrum AI", label: "AI Engineer Intern" },
        ];

  const rawHighlights: HighlightItem[] =
    Array.isArray(config.highlights) && config.highlights.length > 0
      ? (config.highlights as HighlightItem[])
      : [
          {
            icon: "Bot",
            title: "Generative & Agentic AI",
            desc: "Architecting contextual RAG pipelines, multi-step LLM workflows, and tool-using agents with LangChain, LangGraph, Google Gemini, and Groq.",
          },
          {
            icon: "Cpu",
            title: "Computer Vision & Deep Learning",
            desc: "Developing wound segmentation prototypes (AuraMed-AI) using LAB color-space K-Means, ConvNeXt transfer learning, OpenCV, and PyTorch.",
          },
          {
            icon: "Server",
            title: "AI Backend & Applications",
            desc: "Building reliable REST APIs with FastAPI, Django, and Flask alongside user-facing web and React Native applications.",
          },
          {
            icon: "LineChart",
            title: "Data Science & Analytics",
            desc: "Applying exploratory data analysis, feature engineering, SQL querying, and statistical modeling with Pandas, NumPy, and Scikit-learn.",
          },
        ];

  return (
    <section id="about" className="py-20 md:py-32 bg-[#F5F5F7] border-b border-gray-200/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Scroll-scrubbed Apple editorial statement */}
        <div className="mb-14 md:mb-20 max-w-4xl">
          <span className="label-eyebrow text-blue-600 block mb-4">{badge}</span>
          <TextReveal
            text={headline}
            as="h2"
            className="heading-editorial text-gray-950"
            highlightWords={["intelligent", "AI", "LLMs", "computer", "vision", "engineering"]}
            highlightClassName="text-blue-800"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky left narrative column on desktop */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="space-y-5 text-slate-600 text-base leading-relaxed">
              <ScrollReveal direction="up" delay={0.04}>
                <p className="text-[17px] text-gray-800 font-medium leading-relaxed">{p1}</p>
              </ScrollReveal>
              <ScrollReveal direction="up" delay={0.08}>
                <p>{p2}</p>
              </ScrollReveal>
              <ScrollReveal direction="up" delay={0.12}>
                <p>{p3}</p>
              </ScrollReveal>
            </div>

            {/* Verified milestone cards */}
            {stats.length > 0 && (
              <StaggerReveal className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-8 border-t border-gray-200">
                {stats.map((stat, idx) => (
                  <div
                    key={idx}
                    data-stagger-item
                    className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-2xs hover:border-blue-200 transition-colors"
                  >
                    <div className="text-sm sm:text-base font-bold text-gray-900 tracking-tight">
                      {stat.value}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 leading-snug">{stat.label}</div>
                  </div>
                ))}
              </StaggerReveal>
            )}
          </div>

          {/* Right: Focus Cards with subtle desktop parallax */}
          <div className="lg:col-span-6">
            <ParallaxImage speed={-28}>
              <StaggerReveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                {rawHighlights.map((item, idx) => {
                  const Icon = getIcon(item.icon);
                  return (
                    <div
                      key={idx}
                      data-stagger-item
                      className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-2xs hover:border-blue-200 hover:shadow-md transition-all duration-300 group hover-lift"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-gray-900">{item.title}</h3>
                          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </StaggerReveal>
            </ParallaxImage>
          </div>
        </div>
      </div>
    </section>
  );
}
