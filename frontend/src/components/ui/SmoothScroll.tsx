"use client";

import { useEffect, useRef } from "react";
import type Lenis from "lenis";

interface LenisWindow extends Window {
  __lenis?: Lenis;
}

/**
 * Smooth scroll provider using Lenis dynamically imported after hydration
 * and synchronized with GSAP ScrollTrigger so it never blocks initial TBT/LCP.
 * Respects prefers-reduced-motion: reduce.
 */
export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let isMounted = true;
    let tickerFn: ((time: number) => void) | null = null;
    let gsapRef: typeof import("gsap").default | null = null;

    const init = async () => {
      try {
        const [{ default: LenisCtor }, { default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (!isMounted) return;

        gsap.registerPlugin(ScrollTrigger);
        gsapRef = gsap;

        const lenis = new LenisCtor({
          duration: 1.15,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 0.95,
          touchMultiplier: 1.4,
        });

        lenisRef.current = lenis;
        (window as LenisWindow).__lenis = lenis;

        lenis.on("scroll", ScrollTrigger.update);

        tickerFn = (time: number) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(tickerFn);
        gsap.ticker.lagSmoothing(0);
      } catch {
        // Fallback silently to native scrolling
      }
    };

    const timer = window.setTimeout(init, 60);

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
      if (tickerFn && gsapRef) {
        gsapRef.ticker.remove(tickerFn);
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      if (typeof window !== "undefined") {
        delete (window as LenisWindow).__lenis;
      }
    };
  }, []);

  return null;
}
