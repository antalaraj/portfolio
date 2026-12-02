import { Calendar, BookOpen } from "lucide-react";
import { Education } from "@/types";
import { formatDate } from "@/lib/utils";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { StaggerReveal } from "@/components/motion/MotionPrimitives";
import { DEFAULT_SECTION_COPY, strVal } from "@/lib/siteContent";

interface EducationSectionProps {
  items: Education[];
  title?: string;
  subtitle?: string;
  config?: Record<string, unknown>;
}

export function EducationSection({
  items,
  title = DEFAULT_SECTION_COPY.education.title,
  subtitle = DEFAULT_SECTION_COPY.education.subtitle,
  config = {},
}: EducationSectionProps) {
  const eyebrowText = strVal(config.eyebrow_text, DEFAULT_SECTION_COPY.education.eyebrow_text);
  const credentialLabel = strVal(config.credential_label, DEFAULT_SECTION_COPY.education.credential_label);
  const specializationLabel = strVal(config.specialization_label, DEFAULT_SECTION_COPY.education.specialization_label);
  const presentLabel = strVal(config.present_label, DEFAULT_SECTION_COPY.education.present_label);

  return (
    <section id="education" className="below-fold-auto py-20 md:py-28 bg-white border-b border-gray-100 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="max-w-2xl mb-12">
          <span className="eyebrow-pill">{eyebrowText}</span>
          <h2 className="heading-section text-gray-950">{title}</h2>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">{subtitle}</p>
        </ScrollReveal>

        {/* Clean architectural divider rows instead of uniform boxed grid */}
        <StaggerReveal className="border-t border-gray-200 divide-y divide-gray-200">
          {items.map((edu, idx) => (
            <div
              key={edu.id}
              data-stagger-item
              className="group/edu py-6 sm:py-8 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-xl grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start transition-colors duration-200 hover:bg-slate-50/70"
            >
              <div className="md:col-span-4 space-y-1.5">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono-tech uppercase tracking-wider text-blue-600 font-semibold">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-blue-500/60 group-hover/edu:bg-blue-600 group-hover/edu:scale-125 transition-all duration-200"
                    aria-hidden="true"
                  />
                  {String(idx + 1).padStart(2, "0")} · {credentialLabel}
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-slate-600 block">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {formatDate(edu.start_date)} — {edu.end_date ? formatDate(edu.end_date) : presentLabel}
                </div>
                {edu.grade && (
                  <div className="text-xs font-semibold text-emerald-700">{edu.grade}</div>
                )}
              </div>

              <div className="md:col-span-8">
                <h3 className="text-lg sm:text-xl font-bold text-gray-950 tracking-tight leading-snug transition-colors duration-200 group-hover/edu:text-blue-700">
                  {edu.degree}
                </h3>
                <div className="text-sm font-semibold text-blue-600 mt-1">{edu.institution}</div>
                {edu.field_of_study && (
                  <div className="text-xs font-medium text-slate-600 mt-1.5 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    {specializationLabel}: {edu.field_of_study}
                  </div>
                )}
                {edu.description && (
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-2xl">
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
