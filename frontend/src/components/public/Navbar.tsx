"use client";

import { useState, useEffect, MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, FileText, ArrowUpRight } from "lucide-react";
import { NavigationItem } from "@/types";
import { resolveMediaUrl } from "@/lib/utils";

interface NavbarProps {
  items?: NavigationItem[];
  resumeUrl?: string;
  avatarUrl?: string;
}

const DEFAULT_NAV: NavigationItem[] = [
  { id: "1", label: "About", destination: "/#about", is_external: false, menu_location: "header", display_order: 1, is_active: true },
  { id: "2", label: "Skills", destination: "/#skills", is_external: false, menu_location: "header", display_order: 2, is_active: true },
  { id: "3", label: "Projects", destination: "/#projects", is_external: false, menu_location: "header", display_order: 3, is_active: true },
  { id: "4", label: "Experience", destination: "/#experience", is_external: false, menu_location: "header", display_order: 4, is_active: true },
  { id: "5", label: "Education", destination: "/#education", is_external: false, menu_location: "header", display_order: 5, is_active: true },
  { id: "6", label: "Contact", destination: "/#contact", is_external: false, menu_location: "header", display_order: 6, is_active: true },
];

export function Navbar({ items = [], resumeUrl = "/resume", avatarUrl }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [onDarkSection, setOnDarkSection] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("hero");

  const navItems = (items.length > 0 ? items : DEFAULT_NAV).filter(
    (item) => item.destination !== "/#hero" && item.label.toLowerCase() !== "home"
  );

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);

      const sections = ["hero", "about", "projects", "skills", "experience", "education", "contact"];
      const offset = 140;
      let current = "hero";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset && rect.bottom > 80) {
            current = id;
          }
        }
      }
      setActiveSection(current);

      const projectsEl = document.getElementById("projects");
      if (projectsEl) {
        const rect = projectsEl.getBoundingClientRect();
        setOnDarkSection(rect.top <= 48 && rect.bottom > 48);
      } else {
        setOnDarkSection(false);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleAnchorClick = (e: MouseEvent<HTMLAnchorElement>, destination: string) => {
    setIsOpen(false);
    if (!destination.includes("#")) return;

    const hash = destination.split("#")[1];
    if (!hash) return;

    const target = document.getElementById(hash);
    if (target && window.location.pathname === "/") {
      e.preventDefault();
      const lenis = (window as unknown as { __lenis?: { scrollTo: (el: HTMLElement, opts: { offset: number; duration: number }) => void } }).__lenis;
      if (lenis) {
        lenis.scrollTo(target, { offset: -64, duration: 1.05 });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      window.history.replaceState(null, "", `/#${hash}`);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        onDarkSection
          ? "bg-zinc-950/82 backdrop-blur-xl border-b border-white/10 text-white"
          : scrolled
          ? "bg-white/86 backdrop-blur-xl border-b border-gray-200/70 shadow-[0_1px_12px_rgba(0,0,0,0.03)] text-gray-900"
          : "bg-white/0 border-b border-transparent text-gray-900"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group shrink-0"
          onClick={() => setIsOpen(false)}
        >
          {avatarUrl ? (
            <div
              className={`w-8 h-8 rounded-full overflow-hidden border shrink-0 relative transition-all ${
                onDarkSection ? "border-white/20" : "border-gray-200/90"
              }`}
            >
              <Image
                src={resolveMediaUrl(avatarUrl)}
                alt="Raj Antala"
                fill
                sizes="32px"
                quality={90}
                className="object-cover object-[center_15%]"
              />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-gray-900 text-white font-bold flex items-center justify-center text-xs tracking-tight">
              RA
            </div>
          )}
          <span
            className={`font-semibold tracking-tight text-[15px] transition-colors ${
              onDarkSection ? "text-white group-hover:text-blue-400" : "text-gray-900 group-hover:text-blue-600"
            }`}
          >
            Raj Antala
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1" role="navigation" aria-label="Primary navigation">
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
                className={`relative px-3 py-1.5 text-[13px] font-medium rounded-full transition-all duration-200 ${
                  onDarkSection
                    ? isActive
                      ? "text-white bg-white/12"
                      : "text-zinc-300 hover:text-white hover:bg-white/8"
                    : isActive
                    ? "text-blue-600 bg-blue-50/80"
                    : "text-slate-600 hover:text-gray-900 hover:bg-gray-100/80"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href={resumeUrl}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-all ${
              onDarkSection
                ? "border-white/20 text-zinc-100 bg-white/5 hover:bg-white/10"
                : "border-gray-300 text-gray-800 bg-white hover:bg-slate-50 hover:border-gray-400"
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-blue-500" />
            Resume
          </Link>
          <Link
            href="/#contact"
            onClick={(e) => handleAnchorClick(e, "/#contact")}
            className="inline-flex items-center gap-1 px-4 py-1.5 text-xs font-semibold rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-xs"
          >
            Connect
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href={resumeUrl}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${
              onDarkSection
                ? "border-white/20 bg-white/10 text-white"
                : "border-blue-200 bg-blue-50 text-blue-700"
            }`}
            aria-label="View Resume"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            Resume
          </Link>
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setIsOpen(!isOpen)}
            className={`p-2 rounded-full transition-colors ${
              onDarkSection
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
          className="fixed inset-0 top-16 bg-black/25 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="relative z-50 md:hidden bg-white text-gray-900 border-b border-gray-200 px-4 pt-3 pb-6 shadow-xl">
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
              <Link
                href={resumeUrl}
                onClick={() => setIsOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-full border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
              >
                <FileText className="w-4 h-4 text-blue-600" />
                View &amp; Download Resume
              </Link>
              <Link
                href="/#contact"
                onClick={(e) => handleAnchorClick(e, "/#contact")}
                className="w-full text-center py-3 text-sm font-semibold rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
