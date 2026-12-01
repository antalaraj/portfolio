import { Award, ArrowUpRight } from "lucide-react";
import { Certification } from "@/types";
import { formatDate } from "@/lib/utils";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface CertificationSectionProps {
  items: Certification[];
  title?: string;
  subtitle?: string;
}

export function CertificationSection({
  items,
  title = "Licenses & Certifications",
  subtitle = "Industry-recognized qualifications validating machine learning, deep learning, and cloud skills.",
}: CertificationSectionProps) {
  return (
    <section id="certifications" className="py-20 md:py-28 bg-slate-50/60 border-b border-gray-100 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="max-w-2xl mb-14">
          <span className="eyebrow-pill">Credentials</span>
          <h2 className="heading-section text-gray-900">{title}</h2>
          <p className="mt-4 text-slate-600 text-base leading-relaxed">{subtitle}</p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {items.map((cert, idx) => (
            <ScrollReveal key={cert.id} direction="up" delay={0.06 * idx}>
              <div className="bg-white rounded-2xl double-bezel hover:border-blue-200 transition-all duration-300 flex flex-col hover-lift h-full overflow-hidden">
                <div className="h-[3px] bg-gradient-to-r from-blue-600 to-indigo-600" />
                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 flex items-center justify-center mb-4">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 leading-snug">{cert.title}</h3>
                  <div className="text-xs font-semibold text-blue-600 mt-1">{cert.issuer}</div>
                  <div className="mt-3 text-[11px] text-slate-500 font-mono bg-slate-50 border border-gray-200 px-2.5 py-1.5 rounded-lg w-fit">
                    Issued: {formatDate(cert.issue_date)}
                  </div>

                  {cert.credential_url && (
                    <div className="pt-4 border-t border-gray-100 mt-auto">
                      <a
                        href={cert.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        View Credential
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
