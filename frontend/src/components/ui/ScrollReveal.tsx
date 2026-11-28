"use client";

import { useRef, useEffect, ReactNode, ElementType } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "fade";
  distance?: number;
  duration?: number;
  threshold?: number;
  once?: boolean;
  as?: ElementType;
}

/**
 * Lightweight IntersectionObserver scroll reveal with fast-scroll / anchor-jump fallback
 * and reduced-motion safety so elements never remain stuck at opacity: 0.
 */
export function ScrollReveal({
  children,
  className,
  delay = 0,
  direction = "up",
  distance = 24,
  duration = 0.65,
  threshold = 0.01,
  once = true,
  as: Tag = "div",
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }

    const translateMap = {
      up: `0, ${distance}px`,
      down: `0, -${distance}px`,
      left: `${distance}px, 0`,
      right: `-${distance}px, 0`,
      fade: "0, 0",
    };

    const reveal = () => {
      el.style.opacity = "1";
      el.style.transform = "translate3d(0, 0, 0)";
    };

    // If element is already in or above the viewport on mount (e.g. anchor link), reveal immediately
    const initialRect = el.getBoundingClientRect();
    if (initialRect.top <= window.innerHeight + 60) {
      reveal();
      return;
    }

    el.style.opacity = "0";
    el.style.transform = `translate3d(${translateMap[direction]}, 0)`;
    el.style.transition = `opacity ${duration}s cubic-bezier(0.25,0.1,0.25,1) ${delay}s, transform ${duration}s cubic-bezier(0.25,0.1,0.25,1) ${delay}s`;

    let revealed = false;

    const cleanup = () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScrollFallback);
    };

    const triggerReveal = () => {
      if (revealed && once) return;
      revealed = true;
      reveal();
      if (once) cleanup();
    };

    const onScrollFallback = () => {
      if (revealed && once) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 60) {
        triggerReveal();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 60) {
            triggerReveal();
          } else if (!once) {
            revealed = false;
            el.style.opacity = "0";
            el.style.transform = `translate3d(${translateMap[direction]}, 0)`;
          }
        });
      },
      { threshold, rootMargin: "80px 0px 40px 0px" }
    );

    observer.observe(el);
    window.addEventListener("scroll", onScrollFallback, { passive: true });
    return cleanup;
  }, [delay, direction, distance, duration, once, threshold]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
