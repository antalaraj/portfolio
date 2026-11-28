import Link from "next/link";
import { Mail, Shield } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { FooterSetting, NavigationItem, Profile } from "@/types";

interface FooterProps {
  setting?: FooterSetting;
  navItems?: NavigationItem[];
  profile?: Profile;
}

export function Footer({ setting, profile }: FooterProps) {
  if (setting && setting.is_visible === false) return null;

  const currentYear = new Date().getFullYear();
  const fullName = profile?.full_name || "Raj Antala";
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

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

  const footerNav = [
    { label: "About", href: "/#about" },
    { label: "Skills", href: "/#skills" },
    { label: "Projects", href: "/#projects" },
    { label: "Experience", href: "/#experience" },
    { label: "Education", href: "/#education" },
    { label: "Contact", href: "/#contact" },
    { label: "Resume", href: "/resume" },
    { label: "All Projects", href: "/projects" },
  ];

  return (
    <footer className="bg-white border-t border-gray-100">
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
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">{description}</p>

            {/* Social links */}
            <div className="flex items-center gap-2 mt-6">
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-gray-50 text-slate-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-200 transition-all hover:scale-105"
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
                  className="p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:text-blue-700 hover:bg-blue-100 border border-blue-100 transition-all hover:scale-105"
                  aria-label="LinkedIn Profile"
                >
                  <LinkedinIcon className="w-4 h-4" />
                </a>
              )}
              {emailHref && (
                <a
                  href={emailHref}
                  className="p-2.5 rounded-xl bg-gray-50 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 border border-gray-200 transition-all hover:scale-105"
                  aria-label="Contact Email"
                >
                  <Mail className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <div className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-5">Navigation</div>
            <ul className="space-y-3">
              {footerNav.slice(0, 5).map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-500 hover:text-blue-600 transition-colors inline-flex items-center gap-1 group"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-5">More</div>
            <ul className="space-y-3">
              {footerNav.slice(5).map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-500 hover:text-blue-600 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-600 transition-colors"
                >
                  <Shield className="w-3 h-3" />
                  CMS Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-600">{copyright}</div>
          <div className="text-xs text-slate-600">
            Built with Next.js, Django &amp; Neon PostgreSQL
          </div>
        </div>
      </div>
    </footer>
  );
}
