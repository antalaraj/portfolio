import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageSection } from "@/types";
import { resolveMediaUrl } from "@/lib/utils";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface CustomSectionProps {
  section: PageSection;
}

const str = (val: unknown): string => (typeof val === "string" ? val : "");

export function CustomSection({ section }: CustomSectionProps) {
  const config = section.config_data || {};
  const eyebrow = str(config.eyebrow_text) || "Featured Section";
  const body = str(config.body);
  const ctaLabel = str(config.cta_label);
  const ctaLink = str(config.cta_link);
  const imageUrl = str(config.image_url);
  const tone = str(config.tone) || "light";

  const wrapperClass =
    tone === "dark"
      ? "bg-[#09090B] text-white border-y border-white/10"
      : tone === "muted"
        ? "bg-[#F5F5F7] text-gray-900 border-b border-gray-200/80"
        : "bg-white text-gray-900 border-b border-gray-100";

  const bodyLines = body
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <section
      id={`section-${section.id.slice(0, 8)}`}
      className={`below-fold-auto py-20 md:py-24 scroll-mt-20 ${wrapperClass}`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 ${imageUrl ? "lg:grid-cols-12 gap-10 items-center" : ""}`}
        >
          <ScrollReveal direction="up" className={imageUrl ? "lg:col-span-7" : "max-w-3xl"}>
            <span className={tone === "dark" ? "eyebrow-pill-dark" : "eyebrow-pill"}>
              {eyebrow}
            </span>
            {section.title && (
              <h2
                className={`heading-section ${
                  tone === "dark" ? "text-white" : "text-gray-950"
                }`}
              >
                {section.title}
              </h2>
            )}
            {section.subtitle && (
              <p
                className={`mt-3 text-base leading-relaxed ${
                  tone === "dark" ? "text-zinc-300" : "text-slate-600"
                }`}
              >
                {section.subtitle}
              </p>
            )}

            {bodyLines.length > 0 && (
              <div
                className={`mt-5 space-y-3 text-sm sm:text-base leading-relaxed ${
                  tone === "dark" ? "text-zinc-300" : "text-slate-600"
                }`}
              >
                {bodyLines.map((line, idx) => (
                  <p key={idx}>{line}</p>
                ))}
              </div>
            )}

            {ctaLabel && ctaLink && (
              <div className="mt-7">
                {ctaLink.startsWith("http") ? (
                  <a
                    href={ctaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary inline-flex items-center gap-1.5 text-xs px-5 py-2.5"
                  >
                    {ctaLabel}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link
                    href={ctaLink}
                    className="btn-primary inline-flex items-center gap-1.5 text-xs px-5 py-2.5"
                  >
                    {ctaLabel}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}
          </ScrollReveal>

          {imageUrl && (
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden double-bezel bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveMediaUrl(imageUrl)}
                  alt={section.title || eyebrow}
                  className="w-full h-auto object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
