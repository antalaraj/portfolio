"use client";

import { useEffect, useRef, ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/* -------------------------------------------------------------------------- */
/* 1. SplitTextReveal — Masked word-level kinetic typography reveal            */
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
  stagger = 0.045,
  duration = 0.75,
  triggerOnScroll = true,
  as: Tag = "h2",
}: SplitTextRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const words = el.querySelectorAll("[data-split-word]");
    if (words.length === 0) return;

    if (prefersReduced) {
      gsap.set(words, { yPercent: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration,
          delay,
          stagger,
          ease: "power3.out",
          ...(triggerOnScroll
            ? {
                scrollTrigger: {
                  trigger: el,
                  start: "top 86%",
                  once: true,
                },
              }
            : {}),
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [text, delay, stagger, duration, triggerOnScroll]);

  const tokens = text.split(/(\s+)/);

  return (
    <Tag ref={containerRef as React.RefObject<never>} className={cn("overflow-hidden", className)}>
      {tokens.map((token, idx) => {
        if (/^\s+$/.test(token)) {
          return <span key={idx}>{token}</span>;
        }
        const cleanWord = token.replace(/[.,!?;:]/g, "");
        const highlightClass = highlightWords[cleanWord] || highlightWords[token] || "";
        return (
          <span key={idx} className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]">
            <span
              data-split-word
              className={cn("inline-block will-change-transform", wordClassName, highlightClass)}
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
/* 2. TextReveal — Apple ProDisplay XDR style scroll-scrubbed word illuminate */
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
  highlightClassName = "text-blue-700",
  as: Tag = "p",
}: TextRevealProps) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const words = el.querySelectorAll("[data-reveal-word]");
    if (words.length === 0) return;

    if (prefersReduced) {
      gsap.set(words, { opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0.78 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            end: "bottom 48%",
            scrub: 0.6,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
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
/* 3. ParallaxImage — Scroll-driven vertical parallax                         */
/* -------------------------------------------------------------------------- */
interface ParallaxImageProps {
  children: ReactNode;
  className?: string;
  speed?: number; // negative moves up faster, positive lags
}

export function ParallaxImage({ children, className, speed = -36 }: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      gsap.fromTo(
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
          },
        }
      );
    });

    return () => mm.revert();
  }, [speed]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. ImageZoom — Scroll-controlled scale zoom                                */
/* -------------------------------------------------------------------------- */
interface ImageZoomProps {
  children: ReactNode;
  className?: string;
  fromScale?: number;
  toScale?: number;
}

export function ImageZoom({
  children,
  className,
  fromScale = 0.93,
  toScale = 1,
}: ImageZoomProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scale: fromScale },
        {
          scale: toScale,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            end: "center 50%",
            scrub: 0.6,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [fromScale, toScale]);

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. StaggerReveal — Scroll-triggered staggered children entrance            */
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
  stagger = 0.07,
  y = 24,
  duration = 0.65,
  selector = "[data-stagger-item]",
}: StaggerRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const items = el.querySelectorAll(selector);
    if (items.length === 0) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      gsap.set(items, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration,
          stagger,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 84%",
            once: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [stagger, y, duration, selector]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. PinnedSection — Desktop-only sticky/pinned GSAP container               */
/* -------------------------------------------------------------------------- */
interface PinnedSectionProps {
  children: ReactNode;
  className?: string;
  scrollLength?: string;
}

export function PinnedSection({
  children,
  className,
  scrollLength = "+=160%",
}: PinnedSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: scrollLength,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
      });
    });

    return () => mm.revert();
  }, [scrollLength]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. HorizontalScroll — Desktop-only horizontal track controlled by scroll   */
/* -------------------------------------------------------------------------- */
interface HorizontalScrollProps {
  children: ReactNode;
  className?: string;
  trackClassName?: string;
}

export function HorizontalScroll({
  children,
  className,
  trackClassName,
}: HorizontalScrollProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 96);
      gsap.to(track, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, 400)}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={sectionRef} className={cn("overflow-hidden", className)}>
      <div ref={trackRef} className={cn("flex flex-col lg:flex-row gap-6", trackClassName)}>
        {children}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. AnimatedCounter — Smooth number count-up on scroll                      */
/* -------------------------------------------------------------------------- */
interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  suffix = "",
  prefix = "",
  duration = 1.2,
  className,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      el.textContent = `${prefix}${value}${suffix}`;
      return;
    }

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(counter, {
        val: value,
        duration,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true,
        },
        onUpdate: () => {
          el.textContent = `${prefix}${Math.round(counter.val)}${suffix}`;
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [value, suffix, prefix, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* 9. SectionTransition — Smooth tonal transition wrapper                     */
/* -------------------------------------------------------------------------- */
interface SectionTransitionProps {
  children: ReactNode;
  className?: string;
  fromBg?: string;
  toBg?: string;
}

export function SectionTransition({
  children,
  className,
  fromBg = "#FFFFFF",
  toBg = "#09090B",
}: SectionTransitionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      el.style.backgroundColor = toBg;
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { backgroundColor: fromBg },
        {
          backgroundColor: toBg,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            end: "top 25%",
            scrub: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [fromBg, toBg]);

  return (
    <div ref={ref} className={className} style={{ backgroundColor: toBg }}>
      {children}
    </div>
  );
}
