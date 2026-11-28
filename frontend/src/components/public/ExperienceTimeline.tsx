"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Briefcase, Calendar, MapPin, CheckCircle2 } from "lucide-react";
import { Experience } from "@/types";
import { formatDate } from "@/lib/utils";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ExperienceTimelineProps {
  items: Experience[];
  title?: string;
  subtitle?: string;
}

const EMPLOYMENT_TYPE_MAP: Record<string, string> = {
  internship: "Internship",
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  research: "Research Fellow",
  freelance: "Freelance",
};

const KEY_CONTRIBUTION_TERMS = [
  "Luma Assistant",
  "Google Gemini API",
  "AI-powered ERP",
  "Luma ERP / FarmERP",
  "AWS SES",
  "Smart Glasses",
];

function highlightContribution(text: string) {
  for (const term of KEY_CONTRIBUTION_TERMS) {
    if (text.includes(term)) {
      const [before, ...rest] = text.split(term);
      return (
        <>
          {before}
          <span className="font-semibold text-gray-900">{term}</span>
          {rest.join(term)}
        </>
      );
    }
  }
  return text;
}

export function ExperienceTimeline({
  items,
  title = "Professional Experience",
  subtitle = "Practical AI engineering delivering production assistant workflows, LLM integrations, and enterprise capabilities.",
}: ExperienceTimelineProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = timelineRef.current;
    const line = progressLineRef.current;
    if (!container || !line) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      gsap.set(line, { scaleY: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top 80%",
            end: "bottom 55%",
            scrub: 0.6,
          },
        }
      );
    }, timelineRef);

    return () => ctx.revert();
  }, [items.length]);

  return (
    <section id="experience" className="py-20 md:py-32 bg-[#F5F5F7] border-b border-gray-200/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="max-w-2xl mb-14">
          <span className="label-eyebrow text-blue-600 block mb-3">Career Timeline</span>
          <h2 className="heading-section text-gray-950">{title}</h2>
          <p className="mt-4 text-slate-600 text-base leading-relaxed">{subtitle}</p>
        </ScrollReveal>

        <div ref={timelineRef} className="relative">
          {/* Base track line */}
          <div className="absolute left-4 sm:left-5 top-0 bottom-0 w-0.5 bg-gray-200" />
          {/* Scroll-driven animated progress line */}
          <div
            ref={progressLineRef}
            className="absolute left-4 sm:left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-600 via-violet-600 to-blue-500 origin-top"
          />

          <div className="space-y-8">
            {items.map((exp, idx) => {
              const dateStr = `${formatDate(exp.start_date)} — ${
                exp.is_current ? "Present" : exp.end_date ? formatDate(exp.end_date) : "Internship"
              }`;
              const typeLabel =
                EMPLOYMENT_TYPE_MAP[exp.employment_type?.toLowerCase()] || exp.employment_type;

              return (
                <ScrollReveal key={exp.id} direction="up" delay={0.07 * idx}>
                  <div className="relative pl-12 sm:pl-14">
                    {/* Node */}
                    <div className="absolute left-0 top-5 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white border-2 border-blue-600 flex items-center justify-center shadow-sm">
                      <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600" />
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-200/90 p-6 sm:p-8 shadow-2xs hover:border-blue-200 hover:shadow-md transition-all duration-300">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-gray-100">
                        <div>
                          <h3 className="text-lg sm:text-xl font-bold text-gray-950 leading-tight">
                            {exp.job_title}
                          </h3>
                          <div className="text-sm font-semibold text-blue-600 mt-1">
                            {exp.company}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 shrink-0">
                          <span className="inline-flex items-center gap-1 font-mono bg-[#F5F5F7] border border-gray-200 px-3 py-1 rounded-full">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            {dateStr}
                          </span>
                          {exp.location && (
                            <span className="inline-flex items-center gap-1 bg-[#F5F5F7] border border-gray-200 px-3 py-1 rounded-full">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {exp.location}
                            </span>
                          )}
                          {typeLabel && (
                            <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                              {typeLabel}
                            </span>
                          )}
                        </div>
                      </div>

                      {exp.description && (
                        <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                          {exp.description}
                        </p>
                      )}

                      {exp.responsibilities && exp.responsibilities.length > 0 && (
                        <ul className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
                          {exp.responsibilities.map((resp, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2.5 text-sm text-slate-600 bg-[#FAFAFB] border border-gray-100 rounded-xl p-3"
                            >
                              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                              <span className="leading-relaxed">{highlightContribution(resp)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
