"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";

/**
 * Floating Lenis-compatible Back to Top control shown after scrolling past the hero.
 * Adapts subtly when hovering over the dark project showcase band.
 */
export function ScrollToTop() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY;
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const pct = Math.min(1, Math.max(0, y / maxScroll));
        const shouldShow = y > 420;
        setVisible((prev) => (prev === shouldShow ? prev : shouldShow));
        setScrollProgress((prev) => (Math.abs(prev - pct) < 0.01 ? prev : pct));
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const projectsEl = document.getElementById("projects");
    let darkObserver: IntersectionObserver | null = null;
    let resizeTimer = 0;

    const setupDarkObserver = () => {
      darkObserver?.disconnect();
      darkObserver = null;
      if (!projectsEl) return;
      const topOffset = Math.max(100, window.innerHeight - 60);
      darkObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            setOnDark(entry.isIntersecting);
          }
        },
        { rootMargin: `-${topOffset}px 0px -20px 0px`, threshold: 0 }
      );
      darkObserver.observe(projectsEl);
    };

    const handleResize = () => {
      onScroll();
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(setupDarkObserver, 120);
    };

    setupDarkObserver();
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("orientationchange", handleResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      darkObserver?.disconnect();
    };
  }, [pathname]);

  if (pathname?.startsWith("/admin")) return null;

  const handleScrollTop = () => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const lenis = (
      window as unknown as {
        __lenis?: { scrollTo: (target: number, opts?: { duration?: number }) => void };
      }
    ).__lenis;

    if (lenis) {
      lenis.scrollTo(0, { duration: 1.05 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - scrollProgress);

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label="Back to top"
      className={`fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg hover:-translate-y-1 active:scale-95 ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-3 pointer-events-none"
      } ${
        onDark
          ? "bg-zinc-900/95 text-white border border-white/20 hover:bg-zinc-800"
          : "bg-gray-950 text-white border border-white/15 hover:bg-blue-600"
      }`}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
        viewBox="0 0 44 44"
      >
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={onDark ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.14)"}
          strokeWidth="2"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={onDark ? "#60A5FA" : "#3B82F6"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <ArrowUp className="w-4 h-4 relative z-10" />
    </button>
  );
}
