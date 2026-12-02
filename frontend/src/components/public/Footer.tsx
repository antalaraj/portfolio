import Link from "next/link";
import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { AdminFooterLink } from "@/components/public/AdminFooterLink";
import { FooterSetting, NavigationItem, Profile } from "@/types";
import { computeInitials, resolveFooterUiConfig } from "@/lib/siteContent";

interface FooterProps {
  setting?: FooterSetting;
  navItems?: NavigationItem[];
  profile?: Profile;
}

export function Footer({ setting, profile }: FooterProps) {
  if (setting && setting.is_visible === false) return null;

  const currentYear = new Date().getFullYear();
  const fullName = profile?.full_name || "Raj Antala";
  const initials = computeInitials(fullName);
  const footerUi = resolveFooterUiConfig(setting);

  const description =
    setting?.description ||
    "Raj Antala — AI Engineer focused on Generative AI, Agentic AI, Machine Learning and intelligent system development.";
  const copyright =
    setting?.copyright_text || `© ${currentYear} ${fullName}. All rights reserved.`;

  const githubUrl =
    profile?.github_url ||
    setting?.github_url ||
    setting?.social_links?.find((s) => s.platform.toLowerCase() === "github")?.url ||
    "https://github.com/antalaraj";

  const linkedinUrl =
    profile?.linkedin_url ||
    setting?.linkedin_url ||
    setting?.social_links?.find((s) => s.platform.toLowerCase() === "linkedin")?.url ||
    "https://www.linkedin.com/in/antalaraj/";

  const rawEmail =
    profile?.email ||
    setting?.contact_email ||
    setting?.social_links?.find((s) => s.platform.toLowerCase() === "email")?.url?.replace(/^mailto:/, "") ||
    "antalaraj214@gmail.com";

  const emailHref = rawEmail ? `mailto:${rawEmail.replace(/^mailto:/, "")}` : "";

  const navLinks = footerUi.nav_links;
  const moreLinks = footerUi.more_links;

  return (
    <footer className="below-fold-auto bg-white border-t border-gray-100">
      {/* Main footer content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">

          {/* Brand column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3 group mb-5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white font-bold flex items-center justify-center text-sm shadow-sm group-hover:scale-105 transition-transform">
                {initials}
              </div>
              <span className="font-bold text-gray-900 tracking-tight text-base group-hover:text-blue-600 transition-colors">
                {fullName}
              </span>
            </Link>
            <p className="text-sm text-slate-600 max-w-xs leading-relaxed">{description}</p>

            {/* Social links */}
            <div className="flex items-center gap-2 mt-6">
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-gray-50 text-slate-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-200 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:shadow-sm"
                  aria-label="GitHub Profile"
                >
                  <GithubIcon className="w-4 h-4" />
                </a>
              )}
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:text-blue-700 hover:bg-blue-100 border border-blue-100 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:shadow-sm"
                  aria-label="LinkedIn Profile"
                >
                  <LinkedinIcon className="w-4 h-4" />
                </a>
              )}
              {emailHref && (
                <a
                  href={emailHref}
                  className="p-2.5 rounded-xl bg-gray-50 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 border border-gray-200 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:shadow-sm"
                  aria-label="Contact Email"
                >
                  <Mail className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <div className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-5">
              {footerUi.nav_heading}
            </div>
            <ul className="space-y-3">
              {navLinks.map((item, idx) => (
                <li key={`${item.label}-${idx}`}>
                  <Link
                    href={item.href}
                    target={item.is_external ? "_blank" : undefined}
                    rel={item.is_external ? "noopener noreferrer" : undefined}
                    className="link-underline-slide text-sm text-slate-600 hover:text-blue-600 transition-colors inline-flex items-center gap-1 group"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-5">
              {footerUi.more_heading}
            </div>
            <ul className="space-y-3">
              {moreLinks.map((item, idx) => (
                <li key={`${item.label}-${idx}`}>
                  <Link
                    href={item.href}
                    target={item.is_external ? "_blank" : undefined}
                    rel={item.is_external ? "noopener noreferrer" : undefined}
                    className="link-underline-slide text-sm text-slate-600 hover:text-blue-600 transition-colors inline-block"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-600">{copyright}</div>
          <div className="flex items-center gap-3 text-xs text-slate-600">
            {footerUi.built_with_text && <span>{footerUi.built_with_text}</span>}
            {footerUi.built_with_text && footerUi.show_admin_link && (
              <span className="text-slate-300" aria-hidden="true">·</span>
            )}
            {footerUi.show_admin_link && (
              <AdminFooterLink label={footerUi.admin_link_label} />
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
