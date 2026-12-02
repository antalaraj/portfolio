import { Quote } from "lucide-react";
import { Testimonial } from "@/types";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DEFAULT_SECTION_COPY, strVal } from "@/lib/siteContent";

interface TestimonialSectionProps {
  items: Testimonial[];
  title?: string;
  subtitle?: string;
  config?: Record<string, unknown>;
}

export function TestimonialSection({
  items,
  title = DEFAULT_SECTION_COPY.testimonials.title,
  subtitle = DEFAULT_SECTION_COPY.testimonials.subtitle,
  config = {},
}: TestimonialSectionProps) {
  if (!items || items.length === 0) return null;

  const eyebrowText = strVal(config.eyebrow_text, DEFAULT_SECTION_COPY.testimonials.eyebrow_text);

  return (
    <section id="testimonials" className="py-20 md:py-28 bg-white border-b border-gray-100 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="max-w-2xl mb-14">
          <span className="eyebrow-pill">{eyebrowText}</span>
          <h2 className="heading-section text-gray-900">{title}</h2>
          <p className="mt-4 text-slate-600 text-base leading-relaxed">{subtitle}</p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {items.map((test, idx) => (
            <ScrollReveal key={test.id} direction="up" delay={0.08 * idx}>
              <div className="bg-[#FAFAFB] rounded-2xl double-bezel p-6 sm:p-7 hover:bg-white hover:border-blue-200 transition-all duration-300 flex flex-col hover-lift h-full">
                <Quote className="w-7 h-7 text-blue-400 mb-5 opacity-80" />
                <p className="text-base text-slate-700 leading-relaxed italic flex-1">
                  &ldquo;{test.quote}&rdquo;
                </p>
                <div className="mt-6 pt-5 border-t border-gray-200 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700 font-bold flex items-center justify-center text-sm shrink-0">
                    {test.author_name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-900">{test.author_name}</div>
                    <div className="text-xs text-slate-500">
                      {test.designation}{test.company ? ` · ${test.company}` : ""}
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
