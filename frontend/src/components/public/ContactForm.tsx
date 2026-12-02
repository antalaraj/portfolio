"use client";

import { useState } from "react";
import {
  Send,
  Mail,
  MapPin,
  AlertCircle,
  Loader2,
  Download,
  ArrowUpRight,
} from "lucide-react";
import { Profile } from "@/types";
import { publicApi } from "@/services/publicApi";
import { resolveMediaUrl } from "@/lib/utils";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SplitTextReveal } from "@/components/motion/MotionPrimitives";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { DEFAULT_SECTION_COPY, boolVal, strVal } from "@/lib/siteContent";

interface ContactSectionProps {
  profile: Profile;
  title?: string;
  subtitle?: string;
  config?: Record<string, unknown>;
}

interface ContactLinkItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href: string;
  color: string;
  external?: boolean;
  download?: string;
}

function displayShortHost(url: string, fallback: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.hostname.replace(/^www\./, "")}${parsed.pathname}`.replace(/\/$/, "");
  } catch {
    return fallback;
  }
}

export function ContactSection({
  profile,
  title = DEFAULT_SECTION_COPY.contact.title,
  subtitle = DEFAULT_SECTION_COPY.contact.subtitle,
  config = {},
}: ContactSectionProps) {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const c = DEFAULT_SECTION_COPY.contact;
  const eyebrowText = strVal(config.eyebrow_text, c.eyebrow_text);
  const highlightRaw = strVal(config.highlight_words, c.highlight_words);
  const highlightWordsMap = Object.fromEntries(
    highlightRaw
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean)
      .map((w) => [w, "text-blue-600"])
  );

  const showAvailability = boolVal(config.show_availability, c.show_availability);
  const showResumeChannel = boolVal(config.show_resume_channel, c.show_resume_channel);
  const showLocation = boolVal(config.show_location, c.show_location);

  const resumeDownloadUrl = resolveMediaUrl(
    profile.resume_file_url && profile.resume_file_url !== "/resume"
      ? profile.resume_file_url
      : "/antala_raj_resume.pdf"
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      await publicApi.submitContact(formData);
      setSuccess(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send message. Please try again later.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const contactLinks: ContactLinkItem[] = [
    ...(profile.email
      ? [
          {
            icon: Mail,
            label: strVal(config.email_label, c.email_label),
            value: profile.email,
            href: `mailto:${profile.email}`,
            color: "text-blue-600 bg-blue-50",
          },
        ]
      : []),
    ...(profile.linkedin_url
      ? [
          {
            icon: LinkedinIcon,
            label: strVal(config.linkedin_label, c.linkedin_label),
            value: displayShortHost(profile.linkedin_url, "linkedin.com/in/antalaraj"),
            href: profile.linkedin_url,
            color: "text-blue-700 bg-blue-50",
            external: true,
          },
        ]
      : []),
    ...(profile.github_url
      ? [
          {
            icon: GithubIcon,
            label: strVal(config.github_label, c.github_label),
            value: displayShortHost(profile.github_url, "github.com/antalaraj"),
            href: profile.github_url,
            color: "text-gray-900 bg-gray-100",
            external: true,
          },
        ]
      : []),
    ...(showResumeChannel
      ? [
          {
            icon: Download,
            label: strVal(config.resume_label, c.resume_label),
            value: strVal(config.resume_value, c.resume_value),
            href: resumeDownloadUrl,
            color: "text-violet-600 bg-violet-50",
            download: "Raj_Antala_Resume.pdf",
            external: true,
          },
        ]
      : []),
  ];

  const resolvedSubtitle =
    typeof config?.contact_prompt === "string" && config.contact_prompt.trim()
      ? config.contact_prompt
      : subtitle;

  return (
    <section id="contact" className="below-fold-auto py-20 md:py-28 bg-[#F5F5F7] border-b border-gray-200/70 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="eyebrow-pill !mb-0">{eyebrowText}</span>
            {showAvailability && profile.availability_status && (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {profile.availability_status}
              </span>
            )}
          </div>
          <SplitTextReveal
            text={title}
            className="heading-section text-gray-950"
            highlightWords={highlightWordsMap}
            as="h2"
          />
          <ScrollReveal direction="up" delay={0.1}>
            <p className="mt-4 text-slate-600 text-base leading-relaxed max-w-xl">{resolvedSubtitle}</p>
          </ScrollReveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Clean hairline Direct Channels list */}
          <div className="lg:col-span-5 divide-y divide-gray-200 border-y border-gray-200 bg-white/80 rounded-2xl px-5">
            {contactLinks.map((link, idx) => {
              const Icon = link.icon;
              return (
                <ScrollReveal key={idx} direction="up" delay={0.04 * idx}>
                  <a
                    href={link.href}
                    download={link.download}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-4 py-4 group transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl ${link.color} flex items-center justify-center shrink-0 transition-all duration-200 group-hover:scale-105 group-hover:shadow-sm`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono-tech font-semibold text-slate-500 uppercase tracking-wider">
                        {link.label}
                      </div>
                      <div className="text-sm font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                        {link.value}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                  </a>
                </ScrollReveal>
              );
            })}

            {showLocation && profile.location && (
              <ScrollReveal direction="up" delay={0.2}>
                <div className="flex items-center gap-4 py-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-mono-tech font-semibold text-slate-500 uppercase tracking-wider">
                      {strVal(config.location_label, c.location_label)}
                    </div>
                    <div className="text-sm font-semibold text-gray-900">{profile.location}</div>
                  </div>
                </div>
              </ScrollReveal>
            )}
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7">
            <ScrollReveal direction="up" delay={0.08}>
              <div className="bg-white rounded-2xl double-bezel p-6 sm:p-8">
                {success && (
                  <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3 project-stage-in">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                    >
                      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.75" strokeOpacity="0.35" />
                      <path
                        d="M7.5 12.5l3 3 6-6.5"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="check-draw-path"
                      />
                    </svg>
                    <div>
                      <div className="font-semibold">{strVal(config.success_title, c.success_title)}</div>
                      <div className="text-xs text-emerald-700 mt-0.5">
                        {strVal(config.success_body, c.success_body)}
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold">Unable to send message</div>
                      <div className="text-xs text-rose-700 mt-0.5">{error}</div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-gray-700 mb-2"
                      >
                        {strVal(config.name_label, c.name_label)} <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        suppressHydrationWarning
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder={strVal(config.name_placeholder, c.name_placeholder)}
                        className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-[#FAFAFB] text-gray-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(37,99,235,0.08)] transition-all duration-200"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-gray-700 mb-2"
                      >
                        {strVal(config.email_input_label, c.email_input_label)} <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        suppressHydrationWarning
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder={strVal(config.email_placeholder, c.email_placeholder)}
                        className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-[#FAFAFB] text-gray-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(37,99,235,0.08)] transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold text-gray-700 mb-2"
                    >
                      {strVal(config.subject_label, c.subject_label)} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      suppressHydrationWarning
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder={strVal(config.subject_placeholder, c.subject_placeholder)}
                      className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-[#FAFAFB] text-gray-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(37,99,235,0.08)] transition-all duration-200"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-gray-700 mb-2"
                    >
                      {strVal(config.message_label, c.message_label)} <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      suppressHydrationWarning
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={strVal(config.message_placeholder, c.message_placeholder)}
                      className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-[#FAFAFB] text-gray-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(37,99,235,0.08)] transition-all duration-200 resize-y"
                    />
                  </div>

                  <MagneticButton
                    type="submit"
                    disabled={loading}
                    className="group btn-primary px-7 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {strVal(config.submitting_label, c.submitting_label)}
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        {strVal(config.submit_label, c.submit_label)}
                      </>
                    )}
                  </MagneticButton>
                </form>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
