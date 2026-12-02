import { Award, ArrowUpRight } from "lucide-react";
import { Certification } from "@/types";
import { formatDate } from "@/lib/utils";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { DEFAULT_SECTION_COPY, strVal } from "@/lib/siteContent";

interface CertificationSectionProps {
  items: Certification[];
  title?: string;
  subtitle?: string;
  config?: Record<string, unknown>;
}

export function CertificationSection({
  items,
  title = DEFAULT_SECTION_COPY.certifications.title,
  subtitle = DEFAULT_SECTION_COPY.certifications.subtitle,
  config = {},
}: CertificationSectionProps) {
  if (!items || items.length === 0) return null;

  const eyebrowText = strVal(config.eyebrow_text, DEFAULT_SECTION_COPY.certifications.eyebrow_text);
  const credentialCtaLabel = strVal(
    config.credential_cta_label,
    DEFAULT_SECTION_COPY.certifications.credential_cta_label
  );

  return (
    <section id="certifications" className="below-fold-auto py-20 md:py-28 bg-[#F5F5F7] border-b border-gray-200/80 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="max-w-2xl mb-12">
          <span className="eyebrow-pill">{eyebrowText}</span>
          <h2 className="heading-section text-gray-950">{title}</h2>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">{subtitle}</p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((cert, idx) => (
            <ScrollReveal key={cert.id} direction="up" delay={0.05 * idx}>
              <div className="bg-white rounded-2xl double-bezel hover:border-blue-200 transition-all duration-300 flex flex-col hover-lift h-full p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-mono-tech text-slate-500">
                    {formatDate(cert.issue_date)}
                  </span>
                </div>

                <h3 className="text-base font-bold text-gray-950 leading-snug">{cert.title}</h3>
                <div className="text-xs font-semibold text-blue-600 mt-1">{cert.issuer}</div>

                {cert.credential_url && (
                  <div className="pt-4 border-t border-gray-100 mt-5">
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1 text-xs font-semibold text-gray-800 hover:text-blue-600 transition-colors"
                    >
                      {credentialCtaLabel}
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
