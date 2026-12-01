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

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 480);

      const projectsEl = document.getElementById("projects");
      if (projectsEl) {
        const rect = projectsEl.getBoundingClientRect();
        const triggerY = window.innerHeight - 40;
        setOnDark(rect.top <= triggerY && rect.bottom >= triggerY);
      } else {
        setOnDark(false);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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

  return (
    <button
      type="button"
      onClick={handleScrollTop}
      aria-label="Back to top"
      className={`fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg hover:-translate-y-0.5 active:scale-95 ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-3 pointer-events-none"
      } ${
        onDark
          ? "bg-white/95 text-gray-950 border border-white/30 hover:bg-white"
          : "bg-gray-950 text-white border border-white/15 hover:bg-blue-600"
      }`}
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
}
