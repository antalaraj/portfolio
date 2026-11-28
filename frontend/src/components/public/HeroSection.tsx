"use client";

import { useRef, useEffect, MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Mail, Download, Sparkles, ArrowDown, FileText } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { Profile } from "@/types";
import { resolveMediaUrl } from "@/lib/utils";
import { MagneticButton } from "@/components/ui/MagneticButton";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface HeroSectionProps {
  profile: Profile;
  config?: Record<string, unknown>;
}

const asStr = (val: unknown): string => (typeof val === "string" ? val : "");

export function HeroSection({ profile, config = {} }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLParagraphElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bioRef = useRef<HTMLParagraphElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imageInnerRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  const badgeText =
    asStr(config.badge_text) ||
    profile.availability_status ||
    "Open to AI Engineering & Data Science Opportunities";

  const ctaPrimary = asStr(config.cta_primary_label) || "Explore Projects";
  const ctaPrimaryLink = asStr(config.cta_primary_link) || "/#projects";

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

  const displayName =
    profile.full_name === "Antala Raj" ? "Raj Antala" : profile.full_name || "Raj Antala";

  const shortIntro =
    asStr(config.hero_bio) ||
    "AI Engineer focused on Generative AI, Agentic AI, Machine Learning and intelligent application development.";

  // GSAP Entrance Choreography & Scroll Parallax
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const headlineWords = headlineRef.current?.querySelectorAll("[data-hero-word]");

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // 1. Subtle availability & role reveal
      if (badgeRef.current) {
        tl.fromTo(
          badgeRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.55 }
        );
      }

      // 2. Name typography reveal
      if (nameRef.current) {
        tl.fromTo(
          nameRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6 },
          "-=0.32"
        );
      }

      // 3. Role title upward movement
      if (roleRef.current) {
        tl.fromTo(
          roleRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5 },
          "-=0.38"
        );
      }

      // 4. Main editorial headline progressive word reveal
      if (headlineWords && headlineWords.length > 0) {
        tl.fromTo(
          headlineWords,
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.72, stagger: 0.05 },
          "-=0.35"
        );
      }

      // 5. Profile portrait settles smoothly on desktop without shifting mobile LCP paint
      const mmHero = gsap.matchMedia();
      mmHero.add("(min-width: 768px)", () => {
        if (imageWrapRef.current) {
          tl.fromTo(
            imageWrapRef.current,
            { scale: 1.03, y: 10 },
            { scale: 1, y: 0, duration: 0.75, ease: "power2.out" },
            0
          );
        }
      });

      // 6. Supporting description
      if (bioRef.current) {
        tl.fromTo(
          bioRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.55 },
          "-=0.55"
        );
      }

      // 7. Action buttons staggered entrance
      if (ctasRef.current) {
        const items = ctasRef.current.querySelectorAll("[data-hero-cta]");
        tl.fromTo(
          items,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.07 },
          "-=0.35"
        );
      }

      // 8. Scroll indicator
      if (scrollHintRef.current) {
        tl.fromTo(
          scrollHintRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.45 },
          "-=0.2"
        );
      }

      // Gentle desktop image parallax synced to scroll
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        if (imageWrapRef.current) {
          gsap.to(imageWrapRef.current, {
            y: 44,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Very subtle desktop cursor interaction on portrait
  const handlePortraitMove = (e: MouseEvent<HTMLDivElement>) => {
    if (typeof window === "undefined") return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(hover: none)").matches
    ) {
      return;
    }
    const inner = imageInnerRef.current;
    if (!inner) return;
    const rect = inner.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -4;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 4;
    inner.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };

  const handlePortraitLeave = () => {
    if (imageInnerRef.current) {
      imageInnerRef.current.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    }
  };

  const headlineTokens = "Building Intelligent Systems. Engineering What's Next.".split(/(\s+)/);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-[calc(100vh-1rem)] flex flex-col justify-center pt-20 pb-8 sm:pt-28 sm:pb-16 bg-white border-b border-gray-100 overflow-hidden"
    >
      {/* Restrained Apple-like ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 50% at 50% -8%, rgba(37,99,235,0.06) 0%, transparent 68%), radial-gradient(ellipse 45% 35% at 85% 65%, rgba(109,40,217,0.035) 0%, transparent 65%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center">
          {/* Portrait Column (First on mobile, Right on desktop) */}
          <div
            ref={imageWrapRef}
            className="lg:col-span-5 flex justify-center lg:justify-end order-1 lg:order-2"
            onMouseMove={handlePortraitMove}
            onMouseLeave={handlePortraitLeave}
          >
            <div
              ref={imageInnerRef}
              className="relative group w-full max-w-[168px] sm:max-w-[260px] lg:max-w-[390px] transition-transform duration-300 ease-out will-change-transform"
            >
              <div className="relative w-full aspect-[4/5] rounded-3xl bg-[#F5F5F7] border border-gray-200/90 p-2 sm:p-2.5 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.14)]">
                <div className="w-full h-full rounded-2xl overflow-hidden bg-slate-100 relative">
                  {profile.avatar_url ? (
                    <Image
                      src={resolveMediaUrl(profile.avatar_url)}
                      alt={`${displayName} — AI Engineer`}
                      fill
                      sizes="(max-width: 640px) 168px, (max-width: 1024px) 260px, 390px"
                      quality={90}
                      priority
                      fetchPriority="high"
                      className="object-cover object-[center_18%] transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 text-white flex flex-col items-center justify-center p-6 text-center">
                      <span className="text-3xl font-bold tracking-tight">RA</span>
                      <span className="text-xs text-slate-300 mt-1">{displayName}</span>
                    </div>
                  )}
                </div>

                {showExperienceBadge && (
                  <div className="absolute -bottom-3 -left-3 bg-white/95 backdrop-blur-md rounded-xl border border-gray-200 py-2 px-3 shadow-md flex items-center gap-2">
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
          <div className="lg:col-span-7 order-2 lg:order-1 text-center lg:text-left">
            <div ref={badgeRef} className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-5 rounded-full bg-[#F5F5F7] border border-gray-200/80 text-xs font-medium text-slate-700">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>{badgeText}</span>
            </div>

            <div ref={nameRef} className="text-sm sm:text-base font-semibold tracking-tight text-blue-600">
              {displayName}
            </div>

            <p ref={roleRef} className="mt-1 text-xs sm:text-sm font-medium uppercase tracking-[0.14em] text-slate-500">
              AI Engineer
            </p>

            <h1 ref={headlineRef} className="mt-3 heading-hero text-gray-950">
              {headlineTokens.map((token, idx) => {
                if (/^\s+$/.test(token)) return <span key={idx}>{token}</span>;
                const clean = token.replace(/[.,']/g, "");
                const accent = clean === "Intelligent" || clean === "Next";
                return (
                  <span
                    key={idx}
                    className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
                  >
                    <span
                      data-hero-word
                      className={`inline-block ${
                        accent
                          ? "bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent"
                          : ""
                      }`}
                    >
                      {token}
                    </span>
                  </span>
                );
              })}
            </h1>

            <p
              ref={bioRef}
              className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              {shortIntro}
            </p>

            {/* Primary Actions */}
            <div
              ref={ctasRef}
              className="mt-5 sm:mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3 justify-center lg:justify-start"
            >
              <div data-hero-cta>
                <MagneticButton href={ctaPrimaryLink} className="btn-primary">
                  <Sparkles className="w-4 h-4" />
                  {ctaPrimary}
                </MagneticButton>
              </div>

              <div data-hero-cta>
                <MagneticButton
                  href={resumeDownloadUrl}
                  download="Raj_Antala_Resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <Download className="w-4 h-4 text-blue-600" />
                  Download Resume
                </MagneticButton>
              </div>

              <div data-hero-cta>
                <Link
                  href="/resume"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Preview CV
                </Link>
              </div>

              <div
                data-hero-cta
                className="flex items-center gap-1.5 border-t sm:border-t-0 sm:border-l border-gray-200 pt-3 sm:pt-0 sm:pl-3 w-full sm:w-auto justify-center"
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
            </div>

            {/* Scroll Cue */}
            <div
              ref={scrollHintRef}
              className="mt-12 hidden sm:inline-flex items-center gap-2 text-slate-400 text-xs font-medium"
            >
              <span className="scroll-indicator inline-flex">
                <ArrowDown className="w-3.5 h-3.5" />
              </span>
              <span>Scroll to explore the work</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
