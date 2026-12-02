"use client";

import { useRef, useEffect, useState, useMemo, MouseEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { Mail, Download, Sparkles, ArrowDown, FileText } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { Profile } from "@/types";
import { resolveMediaUrl } from "@/lib/utils";
import { resolveHeroPresentation } from "@/lib/siteContent";
import { MagneticButton } from "@/components/ui/MagneticButton";
import {
  DESKTOP_CINEMATIC_MEDIA,
  shouldEnableDesktopMotion,
  subscribeDesktopMotionCapability,
} from "@/lib/deviceCapabilities";

const HeroNeuralCanvas = dynamic(
  () => import("@/components/public/HeroNeuralCanvas").then((m) => m.HeroNeuralCanvas),
  { ssr: false }
);

interface HeroSectionProps {
  profile: Profile;
  config?: Record<string, unknown>;
  resumeDownloadEnabled?: boolean;
}

const asStr = (val: unknown): string => (typeof val === "string" ? val : "");

export function HeroSection({
  profile,
  config = {},
  resumeDownloadEnabled = true,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imageInnerRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  const hero = resolveHeroPresentation(profile, config);

  const roleSegments = useMemo(
    () =>
      hero.roleTagline
        .split(/[·|,]/)
        .map((s) => s.trim())
        .filter(Boolean),
    [hero.roleTagline]
  );
  const [activeRoleIdx, setActiveRoleIdx] = useState(0);
  const [mountCanvas, setMountCanvas] = useState(false);

  // Lazy mount subtle neural canvas after initial paint so FCP/LCP remains untouched
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let idleId = 0;
    const timer = window.setTimeout(() => {
      if (!cancelled) setMountCanvas(true);
    }, 650);
    if (typeof w.requestIdleCallback === "function") {
      idleId = w.requestIdleCallback(() => {
        if (!cancelled) setMountCanvas(true);
      }, { timeout: 650 });
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (idleId && typeof w.cancelIdleCallback === "function") w.cancelIdleCallback(idleId);
    };
  }, []);

  // Animated role highlight cadence across CMS-configured role segments
  useEffect(() => {
    if (roleSegments.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setActiveRoleIdx((prev) => (prev + 1) % roleSegments.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [roleSegments.length]);

  const resumeDownloadUrl = resolveMediaUrl(
    profile.resume_file_url && profile.resume_file_url !== "/resume"
      ? profile.resume_file_url
      : "/antala_raj_resume.pdf"
  );

  const isProfileBadgeEnabled =
    profile.show_experience_badge !== undefined ? Boolean(profile.show_experience_badge) : false;
  const isConfigBadgeEnabled =
    config.show_experience_badge !== undefined ? Boolean(config.show_experience_badge) : false;
  const showExperienceBadge =
    isProfileBadgeEnabled &&
    isConfigBadgeEnabled &&
    Boolean(profile.experience_badge_title || asStr(config.experience_badge_title));

  const experienceBadgeTitle =
    profile.experience_badge_title || asStr(config.experience_badge_title) || "";
  const experienceBadgeSubtitle =
    profile.experience_badge_subtitle || asStr(config.experience_badge_subtitle) || "";

  const displayName = hero.displayName;
  const shortIntro = hero.shortIntro;

  // Deferred desktop-only scroll parallax gated on (min-width: 1024px) and (hover: hover) and (pointer: fine)
  useEffect(() => {
    const section = sectionRef.current;
    const imageWrap = imageWrapRef.current;
    if (!section || !imageWrap) return;

    let isMounted = true;
    let delayTimer: number | null = null;
    let revertMm: (() => void) | null = null;

    const teardown = () => {
      if (delayTimer !== null) {
        window.clearTimeout(delayTimer);
        delayTimer = null;
      }
      revertMm?.();
      revertMm = null;
      imageWrap.style.transform = "";
    };

    const initParallax = async () => {
      if (!isMounted || revertMm || !shouldEnableDesktopMotion()) return;
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (!isMounted || !shouldEnableDesktopMotion() || revertMm) return;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add(DESKTOP_CINEMATIC_MEDIA, () => {
          const tween = gsap.to(imageWrap, {
            y: 40,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });
          return () => {
            tween.kill();
            gsap.set(imageWrap, { clearProps: "transform" });
          };
        });
        revertMm = () => mm.revert();
      } catch {
        // Fallback silently without scroll parallax
      }
    };

    const scheduleInit = () => {
      if (!shouldEnableDesktopMotion() || revertMm) return;
      if (delayTimer === null) {
        delayTimer = window.setTimeout(() => {
          delayTimer = null;
          void initParallax();
        }, 900);
      }
    };

    if (shouldEnableDesktopMotion()) {
      scheduleInit();
    }

    const unsubscribe = subscribeDesktopMotionCapability((enabled) => {
      if (!isMounted) return;
      if (enabled) scheduleInit();
      else teardown();
    });

    return () => {
      isMounted = false;
      unsubscribe();
      teardown();
    };
  }, []);

  // Subtle desktop cursor interaction on portrait (disabled on touch devices & reduced motion)
  const handlePortraitMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!shouldEnableDesktopMotion()) return;
    const inner = imageInnerRef.current;
    if (!inner) return;
    const rect = inner.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (py - 0.5) * -5;
    const ry = (px - 0.5) * 5;
    inner.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    if (glareRef.current) {
      glareRef.current.style.opacity = "1";
      glareRef.current.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.28) 0%, transparent 58%)`;
    }
  };

  const handlePortraitLeave = () => {
    if (imageInnerRef.current) {
      imageInnerRef.current.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  };

  const line1Tokens = hero.line1.split(/(\s+)/);
  const line2Tokens = hero.line2.split(/(\s+)/);

  const renderTokens = (tokens: string[]) =>
    tokens.map((token, idx) => {
      if (/^\s+$/.test(token)) return <span key={idx}>{token}</span>;
      const clean = token.replace(/[.,'!?:;"()]/g, "").toLowerCase();
      const accent = hero.accentSet.has(clean);
      return (
        <span
          key={idx}
          className="inline-block overflow-hidden align-bottom pt-[0.04em] -mt-[0.04em] pb-[0.2em] -mb-[0.2em]"
        >
          <span
            className={`inline-block hero-word-in ${accent
              ? "bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"
              : ""
              }`}
            style={{ animationDelay: `${idx * 14}ms` }}
          >
            {token}
          </span>
        </span>
      );
    });

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-[100svh] flex flex-col justify-center pt-20 pb-8 sm:pt-24 sm:pb-10 bg-white border-b border-gray-100 overflow-hidden"
    >
      {/* Subtle architectural dot grid + interactive neural network + ambient lighting */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-dot-grid" />
      {mountCanvas && <HeroNeuralCanvas sectionRef={sectionRef} />}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 50% at 50% -8%, rgba(37,99,235,0.06) 0%, transparent 68%), radial-gradient(ellipse 45% 35% at 85% 65%, rgba(79,70,229,0.035) 0%, transparent 65%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_285px] xl:grid-cols-[minmax(0,1fr)_330px] gap-6 sm:gap-8 lg:gap-10 items-center">
          {/* Portrait Column (First on mobile, Right on desktop) */}
          <div
            ref={imageWrapRef}
            className="flex justify-center lg:justify-end order-1 lg:order-2"
            onMouseMove={handlePortraitMove}
            onMouseLeave={handlePortraitLeave}
          >
            <div
              ref={imageInnerRef}
              className="relative group w-full max-w-[168px] sm:max-w-[235px] lg:max-w-[285px] xl:max-w-[330px] transition-transform duration-300 ease-out will-change-transform"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-blue-500/12 via-indigo-500/8 to-transparent opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500"
              />
              <div className="relative w-full aspect-[4/5] rounded-3xl bg-[#F5F5F7] double-bezel p-2 sm:p-2.5 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.14)]">
                <div className="w-full h-full rounded-2xl overflow-hidden bg-slate-100 relative">
                  {profile.avatar_url ? (
                    <Image
                      src={resolveMediaUrl(profile.avatar_url)}
                      alt={`${displayName} — AI Engineer`}
                      fill
                      sizes="(max-width: 640px) 168px, (max-width: 1024px) 235px, (max-width: 1280px) 285px, 330px"
                      quality={90}
                      priority
                      fetchPriority="high"
                      className="object-cover object-[center_18%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 text-white flex flex-col items-center justify-center p-6 text-center">
                      <span className="text-3xl font-bold tracking-tight">{hero.initials}</span>
                      <span className="text-xs text-slate-300 mt-1">{displayName}</span>
                    </div>
                  )}
                  <div
                    ref={glareRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
                  />
                </div>

                {showExperienceBadge && (
                  <div className="absolute -bottom-3 -left-3 bg-white/95 backdrop-blur-md rounded-xl border border-gray-200 py-1.5 px-3 shadow-md flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-gray-900 truncate">{experienceBadgeTitle}</div>
                      {experienceBadgeSubtitle && (
                        <div className="text-[10px] text-slate-500 truncate">{experienceBadgeSubtitle}</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Editorial Content Column (Second on mobile, Left on desktop) */}
          <div className="min-w-0 order-2 lg:order-1 text-center lg:text-left">
            {hero.showAvailabilityBadge && hero.badgeText && (
              <div className="inline-flex items-center gap-2 px-3 py-1 mb-3.5 sm:mb-4 rounded-full bg-[#F5F5F7]/90 border border-gray-200/80 text-xs font-medium text-slate-700 shadow-2xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 ring-4 ring-emerald-500/15" />
                </span>
                <span>{hero.badgeText}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1">
              <span className="text-base sm:text-lg font-semibold tracking-tight text-blue-600">
                {displayName}
              </span>
              {roleSegments.length > 0 && (
                <>
                  <span className="text-slate-300" aria-hidden="true">•</span>
                  <p className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-1 text-[11px] sm:text-xs font-mono-tech font-medium uppercase tracking-[0.12em]">
                    {roleSegments.map((role, idx) => {
                      const isActive = roleSegments.length > 1 && idx === activeRoleIdx;
                      return (
                        <span key={`${role}-${idx}`} className="inline-flex items-center gap-2">
                          {idx > 0 && (
                            <span className="text-slate-300" aria-hidden="true">·</span>
                          )}
                          <span
                            className={`transition-colors duration-300 ${
                              isActive
                                ? "text-blue-700 font-semibold"
                                : "text-slate-600"
                            }`}
                          >
                            {role}
                          </span>
                        </span>
                      );
                    })}
                  </p>
                </>
              )}
            </div>

            <h1 className="mt-2.5 sm:mt-3 heading-hero text-gray-950">
              {hero.line1 && (
                <span className="block lg:whitespace-nowrap">{renderTokens(line1Tokens)}</span>
              )}
              {hero.line2 && (
                <span className="block lg:whitespace-nowrap">{renderTokens(line2Tokens)}</span>
              )}
            </h1>

            <p className="mt-3.5 sm:mt-4 text-sm sm:text-base lg:text-[17px] text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
              {shortIntro}
            </p>

            {/* Primary Actions */}
            <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3 justify-center lg:justify-start">
              {hero.ctaPrimaryVisible && hero.ctaPrimaryLabel && (
                <div>
                  <MagneticButton href={hero.ctaPrimaryLink} className="btn-primary py-2.5 px-5">
                    <Sparkles className="w-4 h-4" />
                    {hero.ctaPrimaryLabel}
                  </MagneticButton>
                </div>
              )}

              {hero.ctaDownloadVisible && resumeDownloadEnabled && hero.ctaDownloadLabel && (
                <div>
                  <MagneticButton
                    href={resumeDownloadUrl}
                    download="Raj_Antala_Resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary py-2.5 px-5"
                  >
                    <Download className="w-4 h-4 text-blue-600" />
                    {hero.ctaDownloadLabel}
                  </MagneticButton>
                </div>
              )}

              {hero.ctaPreviewVisible && hero.ctaPreviewLabel && (
                <div>
                  <Link
                    href={hero.ctaPreviewLink}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {hero.ctaPreviewLabel}
                  </Link>
                </div>
              )}

              {hero.showSocialLinks && (
                <div
                  className="flex items-center gap-1.5 border-t sm:border-t-0 sm:border-l border-gray-200 pt-2.5 sm:pt-0 sm:pl-3 w-full sm:w-auto justify-center"
                >
                  {profile.github_url && (
                    <a
                      href={profile.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-slate-500 hover:text-gray-900 hover:bg-slate-100 rounded-full transition-colors"
                      aria-label="GitHub Profile"
                    >
                      <GithubIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </a>
                  )}
                  {profile.linkedin_url && (
                    <a
                      href={profile.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-full transition-colors"
                      aria-label="LinkedIn Profile"
                    >
                      <LinkedinIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </a>
                  )}
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 rounded-full transition-colors"
                      aria-label="Send Email"
                    >
                      <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Scroll Cue */}
            {hero.showScrollCue && hero.scrollCueText && (
              <div className="mt-6 sm:mt-8 hidden sm:inline-flex items-center gap-2 text-slate-400 text-xs font-medium">
                <span className="scroll-indicator inline-flex">
                  <ArrowDown className="w-3.5 h-3.5" />
                </span>
                <span>{hero.scrollCueText}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
