"use client";

import { useState } from "react";
import {
  Send,
  Mail,
  MapPin,
  CheckCircle2,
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

export function ContactSection({
  profile,
  title = "Have an Interesting Idea? Let's Build Something Intelligent.",
  subtitle = "Open to AI Engineering roles, Generative AI collaborations, and intelligent application projects.",
}: ContactSectionProps) {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
            label: "Email",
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
            label: "LinkedIn",
            value: "linkedin.com/in/antalaraj",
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
            label: "GitHub",
            value: "github.com/antalaraj",
            href: profile.github_url,
            color: "text-gray-900 bg-gray-100",
            external: true,
          },
        ]
      : []),
    {
      icon: Download,
      label: "Resume",
      value: "Download PDF Resume",
      href: resumeDownloadUrl,
      color: "text-violet-600 bg-violet-50",
      download: "Raj_Antala_Resume.pdf",
      external: true,
    },
  ];

  return (
    <section id="contact" className="py-20 md:py-28 bg-[#F5F5F7] border-b border-gray-200/70 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <span className="eyebrow-pill">Let&apos;s Connect</span>
          <SplitTextReveal
            text={title}
            className="heading-section text-gray-950"
            highlightWords={{ Intelligent: "text-blue-600" }}
            as="h2"
          />
          <ScrollReveal direction="up" delay={0.1}>
            <p className="mt-4 text-slate-600 text-base leading-relaxed max-w-xl">{subtitle}</p>
          </ScrollReveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left: Direct Channels */}
          <div className="lg:col-span-5 space-y-3">
            {contactLinks.map((link, idx) => {
              const Icon = link.icon;
              return (
                <ScrollReveal key={idx} direction="up" delay={0.05 * idx}>
                  <a
                    href={link.href}
                    download={link.download}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-4 p-4 bg-white rounded-2xl double-bezel hover:border-blue-200 transition-all duration-300 group hover-lift"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl ${link.color} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        {link.label}
                      </div>
                      <div className="text-sm font-semibold text-gray-900 truncate group-hover:text-blue-700 transition-colors">
                        {link.value}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                  </a>
                </ScrollReveal>
              );
            })}

            {profile.location && (
              <ScrollReveal direction="up" delay={0.22}>
                <div className="flex items-center gap-4 p-4 bg-white rounded-2xl double-bezel">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Location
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
                  <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold">Message sent successfully!</div>
                      <div className="text-xs text-emerald-700 mt-0.5">
                        Thank you for reaching out. I will respond shortly.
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
                        Your Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        suppressHydrationWarning
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Jane Doe"
                        className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-[#FAFAFB] text-gray-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-gray-700 mb-2"
                      >
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        suppressHydrationWarning
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="jane@example.com"
                        className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-[#FAFAFB] text-gray-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold text-gray-700 mb-2"
                    >
                      Subject <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      suppressHydrationWarning
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="AI Engineering Role / Collaboration"
                      className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-[#FAFAFB] text-gray-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-gray-700 mb-2"
                    >
                      Message <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      suppressHydrationWarning
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Share details about your team, project, or opportunity..."
                      className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 bg-[#FAFAFB] text-gray-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-y"
                    />
                  </div>

                  <MagneticButton
                    type="submit"
                    disabled={loading}
                    className="btn-primary px-7 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Message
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
