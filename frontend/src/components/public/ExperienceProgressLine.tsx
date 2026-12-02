"use client";

import { useEffect, useRef, ReactNode } from "react";
import {
  DESKTOP_CINEMATIC_MEDIA,
  shouldEnableDesktopMotion,
  subscribeDesktopMotionCapability,
} from "@/lib/deviceCapabilities";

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

    let isMounted = true;
    let initStarted = false;
    let observer: IntersectionObserver | null = null;
    let revertMm: (() => void) | null = null;

    const teardown = () => {
      observer?.disconnect();
      observer = null;
      initStarted = false;
      revertMm?.();
      revertMm = null;
      line.style.transform = "scaleY(1)";
    };

    const startObserver = () => {
      if (!isMounted || initStarted || !shouldEnableDesktopMotion()) {
        line.style.transform = "scaleY(1)";
        return;
      }
      initStarted = true;
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          observer?.disconnect();
          observer = null;
          void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
            ([{ default: gsap }, { ScrollTrigger }]) => {
              if (!isMounted || !shouldEnableDesktopMotion()) return;
              gsap.registerPlugin(ScrollTrigger);
              const mm = gsap.matchMedia();
              mm.add(DESKTOP_CINEMATIC_MEDIA, () => {
                const tween = gsap.fromTo(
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
                      invalidateOnRefresh: true,
                    },
                  }
                );
                return () => {
                  tween.kill();
                  line.style.transform = "scaleY(1)";
                };
              });
              revertMm = () => mm.revert();
            }
          );
        },
        { rootMargin: "350px 0px" }
      );
      observer.observe(container);
    };

    if (shouldEnableDesktopMotion()) {
      startObserver();
    } else {
      line.style.transform = "scaleY(1)";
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
