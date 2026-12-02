"use client";

import { useEffect, useRef, useState, ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  DESKTOP_CINEMATIC_MEDIA,
  prefersReducedMotion,
  shouldEnableDesktopMotion,
  subscribeDesktopMotionCapability,
} from "@/lib/deviceCapabilities";

async function loadGsap() {
  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}

/* -------------------------------------------------------------------------- */
/* 1. SplitTextReveal — Lightweight IntersectionObserver kinetic reveal       */
/* -------------------------------------------------------------------------- */
interface SplitTextRevealProps {
  text: string;
  className?: string;
  wordClassName?: string;
  highlightWords?: Record<string, string>;
  delay?: number;
  stagger?: number;
  duration?: number;
  triggerOnScroll?: boolean;
  as?: "h1" | "h2" | "h3" | "p" | "div";
}

export function SplitTextReveal({
  text,
  className,
  wordClassName,
  highlightWords = {},
  delay = 0,
  stagger = 0.035,
  duration = 0.55,
  triggerOnScroll = true,
  as: Tag = "h2",
}: SplitTextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-split-word]"));
    if (words.length === 0) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      words.forEach((w) => {
        w.style.opacity = "1";
        w.style.transform = "translate3d(0, 0, 0)";
      });
      return;
    }

    const reveal = () => {
      words.forEach((w, i) => {
        w.style.transition = `transform ${duration}s cubic-bezier(0.22,1,0.36,1) ${delay + i * stagger}s, opacity ${duration}s ease ${delay + i * stagger}s`;
        w.style.transform = "translate3d(0, 0, 0)";
        w.style.opacity = "1";
      });
    };

    words.forEach((w) => {
      w.style.transform = "translate3d(0, 100%, 0)";
      w.style.opacity = "0";
    });

    if (!triggerOnScroll) {
      const id = window.requestAnimationFrame(reveal);
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight + 60)) {
          reveal();
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "100px 0px 60px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [text, delay, stagger, duration, triggerOnScroll]);

  const tokens = text.split(/(\s+)/);

  return (
    <Tag ref={containerRef as React.RefObject<never>} className={className}>
      {tokens.map((token, idx) => {
        if (/^\s+$/.test(token)) {
          return <span key={idx}>{token}</span>;
        }
        const cleanWord = token.replace(/[.,!?;:]/g, "");
        const highlightClass = highlightWords[cleanWord] || highlightWords[token] || "";
        return (
          <span
            key={idx}
            className="inline-block overflow-hidden align-bottom pt-[0.04em] -mt-[0.04em] pb-[0.2em] -mb-[0.2em]"
          >
            <span
              data-split-word
              className={cn("inline-block", wordClassName, highlightClass)}
            >
              {token}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. TextReveal — Desktop lazy-GSAP scrub / Mobile accessible static ink     */
/* -------------------------------------------------------------------------- */
interface TextRevealProps {
  text: string;
  className?: string;
  highlightWords?: string[];
  highlightClassName?: string;
  as?: "p" | "h2";
}

export function TextReveal({
  text,
  className,
  highlightWords = [],
  highlightClassName = "text-blue-800",
  as: Tag = "p",
}: TextRevealProps) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let isMounted = true;
    let observer: IntersectionObserver | null = null;
    let revertMm: (() => void) | null = null;
    let initStarted = false;

    const resetWords = () => {
      const words = el.querySelectorAll<HTMLElement>("[data-reveal-word]");
      words.forEach((w) => {
        w.style.opacity = "1";
      });
    };

    const teardown = () => {
      observer?.disconnect();
      observer = null;
      initStarted = false;
      revertMm?.();
      revertMm = null;
      resetWords();
    };

    const startObserver = () => {
      if (!isMounted || initStarted || !shouldEnableDesktopMotion()) return;
      initStarted = true;
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          observer?.disconnect();
          observer = null;
          void loadGsap().then(({ gsap }) => {
            if (!isMounted || !shouldEnableDesktopMotion()) return;
            const words = el.querySelectorAll("[data-reveal-word]");
            if (words.length === 0) return;
            const mm = gsap.matchMedia();
            mm.add(DESKTOP_CINEMATIC_MEDIA, () => {
              const tween = gsap.fromTo(
                words,
                { opacity: 0.88 },
                {
                  opacity: 1,
                  stagger: 0.08,
                  ease: "none",
                  scrollTrigger: {
                    trigger: el,
                    start: "top 82%",
                    end: "bottom 48%",
                    scrub: 0.6,
                    invalidateOnRefresh: true,
                  },
                }
              );
              return () => {
                tween.kill();
                resetWords();
              };
            });
            revertMm = () => mm.revert();
          });
        },
        { rootMargin: "300px 0px" }
      );
      observer.observe(el);
    };

    if (shouldEnableDesktopMotion()) {
      startObserver();
    }

    const unsubscribe = subscribeDesktopMotionCapability((enabled) => {
      if (!isMounted) return;
      if (enabled) startObserver();
      else teardown();
    });

    return () => {
      isMounted = false;
      unsubscribe();
      teardown();
    };
  }, [text]);

  const tokens = text.split(/(\s+)/);
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  return (
    <Tag ref={containerRef as React.RefObject<never>} className={className}>
      {tokens.map((token, idx) => {
        if (/^\s+$/.test(token)) {
          return <span key={idx}>{token}</span>;
        }
        const stripped = token.replace(/[.,!?;:()]/g, "").toLowerCase();
        const isHighlighted = highlightSet.has(stripped);
        return (
          <span
            key={idx}
            data-reveal-word
            className={cn(
              "inline-block transition-colors",
              isHighlighted ? highlightClassName : ""
            )}
          >
            {token}
          </span>
        );
      })}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. ParallaxImage — Desktop-only lazy scroll parallax                       */
/* -------------------------------------------------------------------------- */
interface ParallaxImageProps {
  children: ReactNode;
  className?: string;
  speed?: number;
}

export function ParallaxImage({ children, className, speed = -36 }: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let isMounted = true;
    let observer: IntersectionObserver | null = null;
    let revertMm: (() => void) | null = null;
    let initStarted = false;

    const teardown = () => {
      observer?.disconnect();
      observer = null;
      initStarted = false;
      revertMm?.();
      revertMm = null;
      el.style.transform = "";
    };

    const startObserver = () => {
      if (!isMounted || initStarted || !shouldEnableDesktopMotion()) return;
      initStarted = true;
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          observer?.disconnect();
          observer = null;
          void loadGsap().then(({ gsap }) => {
            if (!isMounted || !shouldEnableDesktopMotion()) return;
            const mm = gsap.matchMedia();
            mm.add(DESKTOP_CINEMATIC_MEDIA, () => {
              const tween = gsap.fromTo(
                el,
                { y: -speed / 2 },
                {
                  y: speed / 2,
                  ease: "none",
                  scrollTrigger: {
                    trigger: el,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.5,
                    invalidateOnRefresh: true,
                  },
                }
              );
              return () => {
                tween.kill();
                gsap.set(el, { clearProps: "transform" });
              };
            });
            revertMm = () => mm.revert();
          });
        },
        { rootMargin: "350px 0px" }
      );
      observer.observe(el);
    };

    if (shouldEnableDesktopMotion()) {
      startObserver();
    }

    const unsubscribe = subscribeDesktopMotionCapability((enabled) => {
      if (!isMounted) return;
      if (enabled) startObserver();
      else teardown();
    });

    return () => {
      isMounted = false;
      unsubscribe();
      teardown();
    };
  }, [speed]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. StaggerReveal — Zero-GSAP CSS IntersectionObserver stagger              */
/* -------------------------------------------------------------------------- */
interface StaggerRevealProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  y?: number;
  duration?: number;
  selector?: string;
}

export function StaggerReveal({
  children,
  className,
  stagger = 0.055,
  y = 18,
  duration = 0.5,
  selector = "[data-stagger-item]",
}: StaggerRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const items = Array.from(el.querySelectorAll<HTMLElement>(selector));
    if (items.length === 0) return;

    if (prefersReducedMotion()) {
      items.forEach((item) => {
        item.style.opacity = "1";
        item.style.transform = "translate3d(0, 0, 0)";
      });
      return;
    }

    items.forEach((item, i) => {
      item.style.opacity = "0";
      item.style.transform = `translate3d(0, ${y}px, 0)`;
      item.style.transition = `opacity ${duration}s cubic-bezier(0.22,1,0.36,1) ${i * stagger}s, transform ${duration}s cubic-bezier(0.22,1,0.36,1) ${i * stagger}s`;
    });

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight + 80)) {
          items.forEach((item) => {
            item.style.opacity = "1";
            item.style.transform = "translate3d(0, 0, 0)";
          });
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px 80px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [stagger, y, duration, selector]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. AnimatedStatValue — Smooth numeric count-up with safe text passthrough  */
/* -------------------------------------------------------------------------- */
interface AnimatedStatValueProps {
  value: string;
  className?: string;
  duration?: number;
}

export function AnimatedStatValue({
  value,
  className,
  duration = 950,
}: AnimatedStatValueProps) {
  const match = value.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
  const numericTarget = match ? parseFloat(match[1]) : null;
  const suffix = match ? match[2] : "";
  const decimals = match && match[1].includes(".") ? match[1].split(".")[1].length : 0;

  const [display, setDisplay] = useState(value);
  const elRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (numericTarget === null || !elRef.current) return;
    if (prefersReducedMotion()) return;

    const el = elRef.current;
    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const current = numericTarget * eased;
          const formatted = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
          setDisplay(`${formatted}${suffix}`);
          if (t < 1) {
            rafId = window.requestAnimationFrame(step);
          } else {
            setDisplay(value);
          }
        };
        rafId = window.requestAnimationFrame(step);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, numericTarget, suffix, decimals, duration]);

  return (
    <span ref={elRef} className={className}>
      {display}
    </span>
  );
}
