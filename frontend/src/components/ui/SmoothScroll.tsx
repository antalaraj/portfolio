"use client";

import { useEffect, useRef } from "react";
import type Lenis from "lenis";
import {
  shouldEnableDesktopMotion,
  subscribeDesktopMotionCapability,
} from "@/lib/deviceCapabilities";

interface LenisWindow extends Window {
  __lenis?: Lenis;
}

/**
 * Unified desktop-only smooth scroll provider using Lenis dynamically imported
 * after hydration and synchronized with GSAP ScrollTrigger.
 * Disabled on touch tablets (including iPad Chrome portrait & landscape) and reduced-motion.
 */
export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    let isMounted = true;
    let initInFlight = false;
    let delayTimer: number | null = null;
    let tickerFn: ((time: number) => void) | null = null;
    let gsapRef: typeof import("gsap").default | null = null;
    let scrollTriggerRef: typeof import("gsap/ScrollTrigger").ScrollTrigger | null = null;
    let intentBound = false;

    const removeIntentListeners = () => {
      if (!intentBound) return;
      intentBound = false;
      window.removeEventListener("wheel", onIntent);
      window.removeEventListener("keydown", onIntent);
      window.removeEventListener("pointerdown", onIntent);
    };

    const destroyLenis = () => {
      if (delayTimer !== null) {
        window.clearTimeout(delayTimer);
        delayTimer = null;
      }
      removeIntentListeners();
      initInFlight = false;
      if (tickerFn && gsapRef) {
        gsapRef.ticker.remove(tickerFn);
        tickerFn = null;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      if (typeof window !== "undefined") {
        delete (window as LenisWindow).__lenis;
      }
      scrollTriggerRef?.refresh();
    };

    const initLenis = async () => {
      if (!isMounted || lenisRef.current || initInFlight || !shouldEnableDesktopMotion()) {
        return;
      }
      initInFlight = true;
      removeIntentListeners();
      if (delayTimer !== null) {
        window.clearTimeout(delayTimer);
        delayTimer = null;
      }

      try {
        const [{ default: LenisCtor }, { default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        initInFlight = false;
        if (!isMounted || !shouldEnableDesktopMotion() || lenisRef.current) return;

        gsap.registerPlugin(ScrollTrigger);
        gsapRef = gsap;
        scrollTriggerRef = ScrollTrigger;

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
        ScrollTrigger.refresh();
      } catch {
        initInFlight = false;
      }
    };

    const onIntent = () => {
      void initLenis();
    };

    const scheduleInit = () => {
      if (!shouldEnableDesktopMotion() || lenisRef.current || initInFlight) return;
      if (!intentBound) {
        intentBound = true;
        window.addEventListener("wheel", onIntent, { passive: true, once: true });
        window.addEventListener("keydown", onIntent, { passive: true, once: true });
        window.addEventListener("pointerdown", onIntent, { passive: true, once: true });
      }
      if (delayTimer === null) {
        delayTimer = window.setTimeout(() => {
          delayTimer = null;
          void initLenis();
        }, 1200);
      }
    };

    if (shouldEnableDesktopMotion()) {
      scheduleInit();
    }

    const unsubscribe = subscribeDesktopMotionCapability((enabled) => {
      if (!isMounted) return;
      if (enabled) {
        scheduleInit();
      } else {
        destroyLenis();
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
      destroyLenis();
    };
  }, []);

  return null;
}
