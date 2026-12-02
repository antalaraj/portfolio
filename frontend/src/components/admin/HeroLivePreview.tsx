"use client";

import { Download, FileText, Sparkles, ArrowDown } from "lucide-react";
import { Profile } from "@/types";
import { resolveHeroPresentation } from "@/lib/siteContent";

interface HeroLivePreviewProps {
  profile: Partial<Profile>;
  config: Record<string, unknown>;
  title?: string;
}

export function HeroLivePreview({ profile, config }: HeroLivePreviewProps) {
  const safeProfile: Profile = {
    id: profile.id || "preview",
    full_name: profile.full_name || "Raj Antala",
    headline: profile.headline || "",
    bio: profile.bio || "",
    email: profile.email || "",
    phone: profile.phone || "",
    location: profile.location || "",
    github_url: profile.github_url || "",
    linkedin_url: profile.linkedin_url || "",
    twitter_url: profile.twitter_url || "",
    availability_status: profile.availability_status || "",
    avatar_url: profile.avatar_url || "",
    resume_file_url: profile.resume_file_url || "",
    show_experience_badge: profile.show_experience_badge,
    experience_badge_title: profile.experience_badge_title,
    experience_badge_subtitle: profile.experience_badge_subtitle,
  };

  const hero = resolveHeroPresentation(safeProfile, config);
  const showExpBadge =
    Boolean(config.show_experience_badge) &&
    Boolean(profile.show_experience_badge ?? true) &&
    Boolean(
      typeof config.experience_badge_title === "string"
        ? config.experience_badge_title
        : profile.experience_badge_title
    );

  const expTitle =
    (typeof config.experience_badge_title === "string" && config.experience_badge_title) ||
    profile.experience_badge_title ||
    "";
  const expSub =
    (typeof config.experience_badge_subtitle === "string" && config.experience_badge_subtitle) ||
    profile.experience_badge_subtitle ||
    "";

  const renderAccentLine = (text: string) =>
    text.split(/(\s+)/).map((tok, i) => {
      if (/^\s+$/.test(tok)) return <span key={i}>{tok}</span>;
      const clean = tok.replace(/[.,'!?:;"()]/g, "").toLowerCase();
      const accent = hero.accentSet.has(clean);
      return (
        <span
          key={i}
          className={
            accent
              ? "bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"
              : "text-gray-950"
          }
        >
          {tok}
        </span>
      );
    });

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-2xs">
      <div className="px-4 py-2.5 border-b border-gray-100 bg-slate-50 flex items-center justify-between text-[11px]">
        <span className="font-bold text-gray-800 uppercase tracking-wider">
          Live Hero Preview (Before Publish)
        </span>
        <span className="font-mono text-slate-500">Reflects unsaved edits</span>
      </div>

      <div className="p-6 sm:p-8 bg-gradient-to-b from-slate-50/40 to-white">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex-1 min-w-0 text-center lg:text-left">
            {hero.showAvailabilityBadge && hero.badgeText && (
              <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-[#F5F5F7] border border-gray-200 text-[11px] font-medium text-slate-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>{hero.badgeText}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs">
              <span className="font-semibold text-blue-600">{hero.displayName}</span>
              {hero.roleTagline && (
                <>
                  <span className="text-slate-300">•</span>
                  <span className="font-mono uppercase tracking-wider text-slate-600 text-[10px]">
                    {hero.roleTagline}
                  </span>
                </>
              )}
            </div>

            <h3 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight leading-[1.1]">
              {hero.line1 && <span className="block">{renderAccentLine(hero.line1)}</span>}
              {hero.line2 && <span className="block">{renderAccentLine(hero.line2)}</span>}
            </h3>

            <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
              {hero.shortIntro}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2">
              {hero.ctaPrimaryVisible && hero.ctaPrimaryLabel && (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gray-950 text-white text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  {hero.ctaPrimaryLabel}
                </span>
              )}
              {hero.ctaDownloadVisible && hero.ctaDownloadLabel && (
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-gray-300 bg-white text-gray-800 text-xs font-semibold">
                  <Download className="w-3.5 h-3.5 text-blue-600" />
                  {hero.ctaDownloadLabel}
                </span>
              )}
              {hero.ctaPreviewVisible && hero.ctaPreviewLabel && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                  <FileText className="w-3.5 h-3.5" />
                  {hero.ctaPreviewLabel}
                </span>
              )}
            </div>

            {hero.showScrollCue && hero.scrollCueText && (
              <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <ArrowDown className="w-3 h-3" />
                <span>{hero.scrollCueText}</span>
              </div>
            )}
          </div>

          <div className="relative w-32 h-40 rounded-2xl bg-slate-100 border border-gray-200 flex items-center justify-center shrink-0 text-xs font-bold text-slate-500">
            <span>{hero.initials} Portrait</span>
            {showExpBadge && (
              <div className="absolute -bottom-2 -left-2 bg-white border border-gray-200 rounded-lg px-2 py-1 shadow-sm text-left max-w-[140px]">
                <div className="text-[10px] font-bold text-gray-900 truncate">{expTitle}</div>
                {expSub && <div className="text-[9px] text-slate-500 truncate">{expSub}</div>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
