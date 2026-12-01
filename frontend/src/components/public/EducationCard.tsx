import { GraduationCap, Calendar, Award, BookOpen } from "lucide-react";
import { Education } from "@/types";
import { formatDate } from "@/lib/utils";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { StaggerReveal } from "@/components/motion/MotionPrimitives";

interface EducationSectionProps {
  items: Education[];
  title?: string;
  subtitle?: string;
}

export function EducationSection({
  items,
  title = "Education",
  subtitle = "Academic foundation in Computer Applications, Artificial Intelligence, and Data Science.",
}: EducationSectionProps) {
  return (
    <section id="education" className="py-20 md:py-28 bg-white border-b border-gray-100 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="max-w-2xl mb-14">
          <span className="eyebrow-pill">Academic Background</span>
          <h2 className="heading-section text-gray-950">{title}</h2>
          <p className="mt-4 text-slate-600 text-base leading-relaxed">{subtitle}</p>
        </ScrollReveal>

        <StaggerReveal className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((edu, idx) => (
            <div
              key={edu.id}
              data-stagger-item
              className="group relative bg-[#FAFAFB] rounded-2xl double-bezel overflow-hidden transition-all duration-300 flex flex-col hover:bg-white hover:border-blue-200 hover-lift"
            >
              <div
                aria-hidden="true"
                className={`h-[3px] w-full ${idx % 2 === 0 ? "bg-blue-600" : "bg-indigo-600"}`}
              />
              <div className="p-6 sm:p-7 flex flex-col flex-1">
              <div className="flex items-start gap-4 mb-5">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                    idx % 2 === 0
                      ? "bg-blue-600 text-white"
                      : "bg-gray-900 text-white"
                  }`}
                >
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-gray-950 leading-snug">{edu.degree}</h3>
                  <div className="text-sm font-semibold text-blue-600 mt-1">{edu.institution}</div>
                  {edu.field_of_study && (
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      {edu.field_of_study}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-4 border-t border-gray-200/70">
                <span className="inline-flex items-center gap-1.5 font-mono bg-white border border-gray-200 px-3 py-1 rounded-full">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  {formatDate(edu.start_date)} — {edu.end_date ? formatDate(edu.end_date) : "Present"}
                </span>
                {edu.grade && (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
                    <Award className="w-3 h-3 text-emerald-600" />
                    {edu.grade}
                  </span>
                )}
              </div>

              {edu.description && (
                <p className="mt-4 text-sm text-slate-600 leading-relaxed flex-1">
                  {edu.description}
                </p>
              )}
              </div>
            </div>
          ))}
        </StaggerReveal>
      </div>
    </section>
  );
}
