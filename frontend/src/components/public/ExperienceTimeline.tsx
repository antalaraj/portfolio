import { Briefcase, Calendar, MapPin } from "lucide-react";
import { Experience } from "@/types";
import { formatDate } from "@/lib/utils";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ExperienceProgressLine } from "@/components/public/ExperienceProgressLine";
import { DEFAULT_SECTION_COPY, strVal } from "@/lib/siteContent";

interface ExperienceTimelineProps {
  items: Experience[];
  title?: string;
  subtitle?: string;
  config?: Record<string, unknown>;
}

const EMPLOYMENT_TYPE_MAP: Record<string, string> = {
  internship: "Internship",
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  research: "Research Fellow",
  freelance: "Freelance",
};

function highlightContribution(text: string, terms: string[]) {
  for (const term of terms) {
    if (term && text.includes(term)) {
      const [before, ...rest] = text.split(term);
      return (
        <>
          {before}
          <span className="font-semibold text-gray-950">{term}</span>
          {rest.join(term)}
        </>
      );
    }
  }
  return text;
}

export function ExperienceTimeline({
  items,
  title = DEFAULT_SECTION_COPY.experience.title,
  subtitle = DEFAULT_SECTION_COPY.experience.subtitle,
  config = {},
}: ExperienceTimelineProps) {
  const eyebrowText = strVal(config.eyebrow_text, DEFAULT_SECTION_COPY.experience.eyebrow_text);
  const presentLabel = strVal(config.present_label, DEFAULT_SECTION_COPY.experience.present_label);
  const termsRaw = strVal(config.highlight_terms, DEFAULT_SECTION_COPY.experience.highlight_terms);
  const highlightTerms = termsRaw.split(",").map((t) => t.trim()).filter(Boolean);

  return (
    <section id="experience" className="below-fold-auto py-20 md:py-28 bg-[#F5F5F7] border-b border-gray-200/80 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="max-w-2xl mb-14">
          <span className="eyebrow-pill">{eyebrowText}</span>
          <h2 className="heading-section text-gray-950">{title}</h2>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">{subtitle}</p>
        </ScrollReveal>

        <ExperienceProgressLine itemCount={items.length}>

          <div className="space-y-8">
            {items.map((exp, idx) => {
              const dateStr = `${formatDate(exp.start_date)} — ${
                exp.is_current ? presentLabel : exp.end_date ? formatDate(exp.end_date) : "Internship"
              }`;
              const typeLabel =
                EMPLOYMENT_TYPE_MAP[exp.employment_type?.toLowerCase()] || exp.employment_type;

              return (
                <ScrollReveal key={exp.id} direction="up" delay={0.07 * idx}>
                  <div className="group/exp relative pl-12 sm:pl-14">
                    {/* Milestone Node */}
                    <div className="absolute left-0 top-6 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white border-2 border-blue-600 ring-4 ring-blue-50/80 flex items-center justify-center shadow-sm transition-all duration-300 group-hover/exp:scale-110 group-hover/exp:shadow-md group-hover/exp:ring-blue-100">
                      <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 transition-transform duration-300 group-hover/exp:-rotate-6" />
                    </div>

                    {/* Editorial 2-Column Career Entry (avoids nested mini-cards) */}
                    <div className="bg-white rounded-2xl double-bezel p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 transition-shadow duration-300 group-hover/exp:shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
                      <div className="lg:col-span-4 space-y-3 lg:border-r lg:border-gray-100 lg:pr-6">
                        {typeLabel && (
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono-tech font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                            {typeLabel}
                          </span>
                        )}
                        <div>
                          <h3 className="text-xl font-bold text-gray-950 tracking-tight leading-tight">
                            {exp.job_title}
                          </h3>
                          <div className="text-sm font-semibold text-blue-600 mt-1">
                            {exp.company}
                          </div>
                        </div>

                        <div className="pt-2 space-y-1.5 text-xs text-slate-600">
                          <div className="flex items-center gap-1.5 font-mono-tech">
                            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{dateStr}</span>
                          </div>
                          {exp.location && (
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{exp.location}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="lg:col-span-8">
                        {exp.description && (
                          <p className="text-sm sm:text-base text-gray-800 font-medium leading-relaxed">
                            {exp.description}
                          </p>
                        )}

                        {exp.responsibilities && exp.responsibilities.length > 0 && (
                          <ul className="mt-5 divide-y divide-gray-100 border-t border-gray-100">
                            {exp.responsibilities.map((resp, i) => (
                              <li
                                key={i}
                                className="py-3 first:pt-3.5 last:pb-0 flex items-start gap-3 text-sm text-slate-600 leading-relaxed transition-transform duration-200 hover:translate-x-1"
                              >
                                <span className="text-[11px] font-mono-tech font-semibold text-blue-600 pt-0.5 shrink-0">
                                  {String(i + 1).padStart(2, "0")}
                                </span>
                                <span>{highlightContribution(resp, highlightTerms)}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </ExperienceProgressLine>
      </div>
    </section>
  );
}
