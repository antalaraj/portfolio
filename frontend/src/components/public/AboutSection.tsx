import { Bot, Cpu, Server, LineChart, Brain, Workflow, CheckCircle2, GraduationCap, Zap, LucideIcon } from "lucide-react";
import { Profile, PageSection } from "@/types";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { TextReveal, ParallaxImage, StaggerReveal, AnimatedStatValue } from "@/components/motion/MotionPrimitives";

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

import { DEFAULT_SECTION_COPY } from "@/lib/siteContent";

const str = (val: unknown): string => (typeof val === "string" ? val : "");

export function AboutSection({ section, config = {} }: AboutSectionProps) {
  const badge = str(config.badge_text) || section?.title || DEFAULT_SECTION_COPY.about.eyebrow;
  const headline =
    str(config.headline) ||
    section?.subtitle ||
    DEFAULT_SECTION_COPY.about.headline;

  const highlightWordsRaw =
    str(config.highlight_words) || DEFAULT_SECTION_COPY.about.highlight_words;
  const highlightWords = highlightWordsRaw
    .split(",")
    .map((w) => w.trim())
    .filter(Boolean);

  const p1 =
    str(config.bio_paragraph_1) ||
    "After completing my Bachelor of Computer Applications (BCA) at LJ University, I pursued a PGDM in Artificial Intelligence and Data Science at AIDTM to connect foundational software engineering with statistical modeling and neural systems.";

  const p2 =
    str(config.bio_paragraph_2) ||
    "During my AI Engineer internship at OpenSpectrum AI, I worked on production conversational capabilities in Luma Assistant, Google Gemini API workflows, intelligent ERP automation, AWS SES messaging, and Smart Glasses integrations.";

  const p3 =
    str(config.bio_paragraph_3) ||
    str(config.core_philosophy) ||
    "My engineering approach favors grounded architecture over hype: explicit tool boundaries, retrieval accuracy checks, clean REST interfaces, and shipping usable interfaces instead of isolated notebooks.";

  const stats: StatItem[] =
    Array.isArray(config.stats) && config.stats.length > 0
      ? (config.stats as StatItem[])
      : [
          { value: "AIDTM · PGDM", label: "AI & Data Science" },
          { value: "LJ University", label: "BCA Graduate" },
          { value: "OpenSpectrum AI", label: "AI Engineer Intern" },
        ];

  const rawHighlights: HighlightItem[] =
    Array.isArray(config.highlights) && config.highlights.length > 0
      ? (config.highlights as HighlightItem[])
      : [
          {
            icon: "Bot",
            title: "Generative & Agentic AI",
            desc: "Designing tool-calling loops, stateful LangGraph orchestration, and RAG pipelines with Google Gemini, Groq, and ChromaDB.",
          },
          {
            icon: "Cpu",
            title: "Computer Vision & Deep Learning",
            desc: "Building segmentation and classification pipelines using OpenCV, LAB K-Means, ConvNeXt-Tiny, PyTorch, and Grad-CAM interpretability.",
          },
          {
            icon: "Server",
            title: "Full-Stack AI & API Systems",
            desc: "Delivering production web & mobile applications backed by Next.js, React, Django REST Framework, FastAPI, and Flask.",
          },
          {
            icon: "LineChart",
            title: "Data Science & Analytics",
            desc: "Conducting exploratory analysis, SQL transformations, feature extraction, and classical ML evaluation with Pandas, NumPy, and Scikit-learn.",
          },
        ];

  return (
    <section id="about" className="mobile-below-fold-auto py-20 md:py-28 bg-[#F5F5F7] border-b border-gray-200/80 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Scroll-scrubbed Apple editorial statement */}
        <div className="mb-12 md:mb-16 max-w-4xl">
          <span className="eyebrow-pill">{badge}</span>
          <TextReveal
            text={headline}
            as="h2"
            className="heading-editorial text-gray-950"
            highlightWords={highlightWords}
            highlightClassName="text-blue-800"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky left narrative column on desktop */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="space-y-4 text-slate-600 text-[15px] sm:text-base leading-relaxed">
              <ScrollReveal direction="up" delay={0.04}>
                <p className="text-base sm:text-[17px] text-gray-900 font-medium leading-relaxed">{p1}</p>
              </ScrollReveal>
              <ScrollReveal direction="up" delay={0.08}>
                <p>{p2}</p>
              </ScrollReveal>
              <ScrollReveal direction="up" delay={0.12}>
                <p>{p3}</p>
              </ScrollReveal>
            </div>

            {/* Editorial hairline milestone strip (avoids repetitive boxed cards) */}
            {stats.length > 0 && (
              <StaggerReveal className="mt-9 pt-6 pb-6 border-y border-gray-300/80 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-4">
                {stats.map((stat, idx) => (
                  <div
                    key={idx}
                    data-stagger-item
                    className={
                      idx > 0
                        ? "sm:border-l sm:border-gray-300/70 sm:pl-4 group/stat"
                        : "group/stat"
                    }
                  >
                    <AnimatedStatValue
                      value={stat.value}
                      className="block text-sm sm:text-base font-bold text-gray-950 tracking-tight transition-colors group-hover/stat:text-blue-700"
                    />
                    <div className="text-xs text-slate-600 mt-1 font-mono-tech">{stat.label}</div>
                  </div>
                ))}
              </StaggerReveal>
            )}
          </div>

          {/* Right: Structured numbered architectural list (contrasts visually with boxed sections) */}
          <div className="lg:col-span-6">
            <ParallaxImage speed={-24}>
              <StaggerReveal className="divide-y divide-gray-200 border-t border-b border-gray-200 bg-white/85 rounded-2xl px-5 sm:px-7">
                {rawHighlights.map((item, idx) => {
                  const Icon = getIcon(item.icon);
                  return (
                    <div
                      key={idx}
                      data-stagger-item
                      className="py-5 sm:py-6 flex items-start gap-4 group relative transition-transform duration-300 hover:translate-x-1"
                    >
                      <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 group-hover:scale-110 group-hover:shadow-sm transition-all duration-300">
                          <Icon className="w-4 h-4 transition-transform duration-300 group-hover:-rotate-3" />
                        </div>
                        <span className="text-[10px] font-mono-tech text-slate-400 group-hover:text-blue-600 transition-colors">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-gray-950 tracking-tight group-hover:text-blue-700 transition-colors">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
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
