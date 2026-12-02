"use client";

import { useEffect, useRef, ReactNode } from "react";

interface ExperienceProgressLineProps {
  itemCount: number;
  children: ReactNode;
}

export function ExperienceProgressLine({ itemCount, children }: ExperienceProgressLineProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = timelineRef.current;
    const line = progressLineRef.current;
    if (!container || !line) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || window.innerWidth < 1024) {
      line.style.transform = "scaleY(1)";
      return;
    }

    let cancelled = false;
    let revertCtx: (() => void) | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
          ([{ default: gsap }, { ScrollTrigger }]) => {
            if (cancelled) return;
            gsap.registerPlugin(ScrollTrigger);
            const ctx = gsap.context(() => {
              gsap.fromTo(
                line,
                { scaleY: 0 },
                {
                  scaleY: 1,
                  ease: "none",
                  scrollTrigger: {
                    trigger: container,
                    start: "top 80%",
                    end: "bottom 55%",
                    scrub: 0.6,
                  },
                }
              );
            }, timelineRef);
            revertCtx = () => ctx.revert();
          }
        );
      },
      { rootMargin: "350px 0px" }
    );

    observer.observe(container);

    return () => {
      cancelled = true;
      observer.disconnect();
      revertCtx?.();
    };
  }, [itemCount]);

  return (
    <div ref={timelineRef} className="relative">
      <div className="absolute left-4 sm:left-5 top-0 bottom-0 w-0.5 bg-gray-200" />
      <div
        ref={progressLineRef}
        className="absolute left-4 sm:left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-600 via-indigo-600 to-blue-500 origin-top"
      />
      {children}
    </div>
  );
}
