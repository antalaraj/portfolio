"use client";

import { useRef, useEffect, ReactNode, ElementType } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "fade";
  distance?: number;
  duration?: number;
  once?: boolean;
  as?: ElementType;
}

interface RevealRecord {
  once: boolean;
  reveal: () => void;
  hide: () => void;
}

const activeElements = new Map<Element, RevealRecord>();
let sharedObserver: IntersectionObserver | null = null;
let scrollRaf = 0;
let scrollBound = false;

function runScrollSafetyCheck() {
  scrollRaf = 0;
  const viewLimit = window.innerHeight + 80;
  for (const [el, rec] of activeElements.entries()) {
    const rect = el.getBoundingClientRect();
    if (rect.top <= viewLimit) {
      rec.reveal();
      if (rec.once) {
        sharedObserver?.unobserve(el);
        activeElements.delete(el);
      }
    }
  }
  if (activeElements.size === 0 && scrollBound) {
    window.removeEventListener("scroll", onSharedScroll);
    scrollBound = false;
  }
}

function onSharedScroll() {
  if (scrollRaf) return;
  scrollRaf = window.requestAnimationFrame(runScrollSafetyCheck);
}

function registerReveal(el: Element, rec: RevealRecord) {
  activeElements.set(el, rec);
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const item = activeElements.get(entry.target);
          if (!item) continue;
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 80) {
            item.reveal();
            if (item.once) {
              sharedObserver?.unobserve(entry.target);
              activeElements.delete(entry.target);
            }
          } else if (!item.once) {
            item.hide();
          }
        }
      },
      { threshold: 0.01, rootMargin: "140px 0px 80px 0px" }
    );
  }
  sharedObserver.observe(el);
  if (!scrollBound) {
    window.addEventListener("scroll", onSharedScroll, { passive: true });
    scrollBound = true;
  }
}

function unregisterReveal(el: Element) {
  sharedObserver?.unobserve(el);
  activeElements.delete(el);
  if (activeElements.size === 0 && scrollBound) {
    window.removeEventListener("scroll", onSharedScroll);
    scrollBound = false;
  }
}

/**
 * Single-observer scroll reveal with zero synchronous mount layout reads,
 * rAF-throttled shared fast-scroll fallback, and reduced-motion safety.
 */
export function ScrollReveal({
  children,
  className,
  delay = 0,
  direction = "up",
  distance = 24,
  duration = 0.65,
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

    el.style.opacity = "0";
    el.style.transform = `translate3d(${translateMap[direction]}, 0)`;
    el.style.transition = `opacity ${duration}s cubic-bezier(0.25,0.1,0.25,1) ${delay}s, transform ${duration}s cubic-bezier(0.25,0.1,0.25,1) ${delay}s`;

    registerReveal(el, {
      once,
      reveal: () => {
        el.style.opacity = "1";
        el.style.transform = "translate3d(0, 0, 0)";
      },
      hide: () => {
        el.style.opacity = "0";
        el.style.transform = `translate3d(${translateMap[direction]}, 0)`;
      },
    });

    return () => unregisterReveal(el);
  }, [delay, direction, distance, duration, once]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
