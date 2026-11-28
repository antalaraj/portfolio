import { Award, ExternalLink } from "lucide-react";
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
    <section id="certifications" className="py-24 md:py-32 bg-slate-50/60 border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" className="max-w-2xl mb-14">
          <span className="label-eyebrow text-blue-600 block mb-3">Credentials</span>
          <h2 className="heading-section text-gray-900">{title}</h2>
          <p className="mt-4 text-slate-500 text-base leading-relaxed">{subtitle}</p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {items.map((cert, idx) => (
            <ScrollReveal key={cert.id} direction="up" delay={0.06 * idx}>
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:border-blue-200 hover:shadow-md transition-all duration-300 flex flex-col hover-lift h-full overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-blue-500 to-violet-500" />
                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600 flex items-center justify-center mb-4">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 leading-snug">{cert.title}</h3>
                  <div className="text-xs font-semibold text-blue-600 mt-1">{cert.issuer}</div>
                  <div className="mt-3 text-[11px] text-slate-400 font-mono bg-slate-50 border border-gray-200 px-2.5 py-1.5 rounded-lg w-fit">
                    Issued: {formatDate(cert.issue_date)}
                  </div>

                  {cert.credential_url && (
                    <div className="mt-auto pt-4 border-t border-gray-100 mt-5">
                      <a
                        href={cert.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        Verify Credential
                        <ExternalLink className="w-3 h-3" />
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
