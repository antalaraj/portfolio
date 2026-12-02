"use client";

import { useState, useEffect, MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, FileText, ArrowUpRight } from "lucide-react";
import { NavigationItem } from "@/types";
import { resolveMediaUrl } from "@/lib/utils";
import { computeInitials, resolveSiteUiContent, SiteUiContent } from "@/lib/siteContent";
import { prefersReducedMotion } from "@/lib/deviceCapabilities";

interface NavbarProps {
  items?: NavigationItem[];
  resumeUrl?: string;
  avatarUrl?: string;
  profileName?: string;
  uiContent?: Partial<SiteUiContent> | Record<string, unknown>;
}

const DEFAULT_NAV: NavigationItem[] = [
  { id: "1", label: "About", destination: "/#about", is_external: false, menu_location: "header", display_order: 1, is_active: true },
  { id: "2", label: "Skills", destination: "/#skills", is_external: false, menu_location: "header", display_order: 2, is_active: true },
  { id: "3", label: "Projects", destination: "/#projects", is_external: false, menu_location: "header", display_order: 3, is_active: true },
  { id: "4", label: "Experience", destination: "/#experience", is_external: false, menu_location: "header", display_order: 4, is_active: true },
  { id: "5", label: "Education", destination: "/#education", is_external: false, menu_location: "header", display_order: 5, is_active: true },
  { id: "6", label: "Contact", destination: "/#contact", is_external: false, menu_location: "header", display_order: 6, is_active: true },
];

export function Navbar({
  items = [],
  resumeUrl = "/resume",
  avatarUrl,
  profileName,
  uiContent,
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [onDarkSection, setOnDarkSection] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("hero");

  const ui = resolveSiteUiContent(uiContent);
  const brandName = ui.brand_name.trim() || profileName || "Raj Antala";
  const brandInitials = computeInitials(brandName, ui.brand_initials);

  const navItems = (items.length > 0 ? items : DEFAULT_NAV).filter(
    (item) => item.destination !== "/#hero" && item.label.toLowerCase() !== "home"
  );

  useEffect(() => {
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const isScrolled = window.scrollY > 24;
        setScrolled((prev) => (prev === isScrolled ? prev : isScrolled));
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    const sectionIds = ["hero", "about", "projects", "skills", "experience", "education", "contact"];
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-140px 0px -65% 0px", threshold: 0 }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    }

    const projectsEl = document.getElementById("projects");
    let darkObserver: IntersectionObserver | null = null;
    let resizeTimer = 0;

    const setupDarkObserver = () => {
      darkObserver?.disconnect();
      darkObserver = null;
      if (!projectsEl) return;
      const bottomPx = Math.max(100, window.innerHeight - 54);
      darkObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            setOnDarkSection(entry.isIntersecting);
          }
        },
        { rootMargin: `-48px 0px -${bottomPx}px 0px`, threshold: 0 }
      );
      darkObserver.observe(projectsEl);
    };

    const handleResize = () => {
      handleScroll();
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(setupDarkObserver, 120);
    };

    setupDarkObserver();
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("orientationchange", handleResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      sectionObserver.disconnect();
      darkObserver?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleAnchorClick = (e: MouseEvent<HTMLAnchorElement>, destination: string) => {
    setIsOpen(false);
    if (!destination.includes("#")) return;

    const hash = destination.split("#")[1];
    if (!hash) return;

    const target = document.getElementById(hash);
    if (target && window.location.pathname === "/") {
      e.preventDefault();
      const lenis = (window as unknown as { __lenis?: { scrollTo: (el: HTMLElement, opts: { offset: number; duration: number }) => void } }).__lenis;
      if (lenis && !prefersReducedMotion()) {
        lenis.scrollTo(target, { offset: -76, duration: 1.05 });
      } else {
        target.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start",
        });
      }
      window.history.replaceState(null, "", `/#${hash}`);
    }
  };

  const isCapsule = scrolled || onDarkSection;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 pointer-events-none ${isCapsule ? "px-3 sm:px-5 pt-2.5 sm:pt-3" : ""
        }`}
    >
      <div
        className={`relative z-50 pointer-events-auto max-w-6xl mx-auto flex items-center justify-between transition-all duration-300 ${onDarkSection
          ? "px-3.5 md:px-4 lg:px-6 h-14 rounded-2xl ios-glass-nav-dark text-white"
          : scrolled
            ? "px-3.5 md:px-4 lg:px-6 h-14 rounded-2xl ios-glass-nav text-gray-900"
            : "px-4 sm:px-6 lg:px-8 h-16 rounded-none bg-transparent border border-transparent text-gray-900"
          }`}
      >
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 lg:gap-2.5 group shrink-0 whitespace-nowrap"
          onClick={() => setIsOpen(false)}
        >
          {avatarUrl ? (
            <div
              className={`w-8 h-8 rounded-full overflow-hidden border shrink-0 relative transition-all ${onDarkSection ? "border-white/20" : "border-gray-200/90"
                }`}
            >
              <Image
                src={resolveMediaUrl(avatarUrl)}
                alt={brandName}
                fill
                sizes="32px"
                quality={90}
                className="object-cover object-[center_15%]"
              />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-gray-900 text-white font-bold flex items-center justify-center text-xs tracking-tight shrink-0">
              {brandInitials}
            </div>
          )}
          <span
            className={`font-semibold tracking-tight text-sm lg:text-[15px] transition-colors ${onDarkSection ? "text-white group-hover:text-blue-400" : "text-gray-900 group-hover:text-blue-600"
              }`}
          >
            {brandName}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex items-center md:gap-0.5 lg:gap-1"
          role="navigation"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const sectionId = item.destination.replace(/^\/?#/, "").replace(/\/?#.*/, "");
            const isActive = activeSection === sectionId;
            return (
              <Link
                key={item.id}
                href={item.destination}
                target={item.is_external ? "_blank" : undefined}
                rel={item.is_external ? "noopener noreferrer" : undefined}
                onClick={(e) => !item.is_external && handleAnchorClick(e, item.destination)}
                className={`relative px-1.5 lg:px-3 py-1.5 text-[11px] sm:text-xs lg:text-[13px] font-medium rounded-full whitespace-nowrap transition-all duration-200 ${onDarkSection
                  ? isActive
                    ? "text-white bg-white/18 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                    : "text-zinc-200 border border-transparent hover:text-white hover:bg-white/10"
                  : isActive
                    ? "text-blue-700 bg-white/60 border border-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_1px_4px_rgba(15,23,42,0.08)]"
                    : "text-gray-800 border border-transparent hover:text-gray-950 hover:bg-white/45"
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center md:gap-1.5 lg:gap-2 shrink-0">
          {ui.nav_resume_visible && ui.nav_resume_label && (
            <Link
              href={resumeUrl}
              className={`inline-flex items-center gap-1.5 px-2.5 lg:px-3.5 py-1.5 text-xs font-semibold rounded-full border whitespace-nowrap transition-all ${onDarkSection
                ? "border-white/22 text-zinc-100 bg-white/10 hover:bg-white/16"
                : scrolled
                  ? "border-white/75 text-gray-900 bg-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] hover:bg-white/70"
                  : "border-gray-300 text-gray-800 bg-white hover:bg-slate-50 hover:border-gray-400"
                }`}
            >
              <FileText className="w-3.5 h-3.5 text-blue-500" />
              {ui.nav_resume_label}
            </Link>
          )}
          {ui.nav_primary_cta_visible && ui.nav_primary_cta_label && (
            <Link
              href={ui.nav_primary_cta_link || "/#contact"}
              onClick={(e) => handleAnchorClick(e, ui.nav_primary_cta_link || "/#contact")}
              className="group inline-flex items-center gap-1 px-3 lg:px-4 py-1.5 text-xs font-semibold rounded-full bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap transition-all shadow-xs"
            >
              {ui.nav_primary_cta_label}
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          {ui.nav_resume_visible && ui.nav_resume_label && (
            <Link
              href={resumeUrl}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${onDarkSection
                ? "border-white/20 bg-white/10 text-white"
                : "border-blue-200 bg-blue-50 text-blue-700"
                }`}
              aria-label={`View ${ui.nav_resume_label}`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              {ui.nav_resume_label}
            </Link>
          )}
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setIsOpen(!isOpen)}
            className={`p-2 rounded-full transition-colors ${onDarkSection
              ? "text-white hover:bg-white/10"
              : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
              }`}
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/25 backdrop-blur-xs z-40 md:hidden pointer-events-auto"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer */}
      {isOpen && (
        <div
          className={`relative z-50 md:hidden pointer-events-auto bg-white/75 backdrop-blur-xl border border-white/75 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_16px_40px_-12px_rgba(15,23,42,0.2)] text-gray-900 px-4 pt-3 pb-6 ${isCapsule ? "mt-2 max-w-6xl mx-auto rounded-2xl" : "mx-3 mt-1 rounded-2xl"
            }`}
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.destination}
                onClick={(e) => handleAnchorClick(e, item.destination)}
                className="px-4 py-3 text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-xl transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 mt-2 border-t border-gray-100 flex flex-col gap-2">
              {ui.nav_resume_visible && ui.mobile_resume_label && (
                <Link
                  href={resumeUrl}
                  onClick={() => setIsOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-full border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                >
                  <FileText className="w-4 h-4 text-blue-600" />
                  {ui.mobile_resume_label}
                </Link>
              )}
              {ui.nav_primary_cta_visible && ui.mobile_cta_label && (
                <Link
                  href={ui.mobile_cta_link || "/#contact"}
                  onClick={(e) => handleAnchorClick(e, ui.mobile_cta_link || "/#contact")}
                  className="w-full text-center py-3 text-sm font-semibold rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  {ui.mobile_cta_label}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
