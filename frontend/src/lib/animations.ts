/**
 * Animation utilities — Apple-inspired cinematic scroll system
 * Uses GSAP + ScrollTrigger with proper cleanup patterns
 */

import type { gsap as GSAPType } from "gsap";

// Easing presets matching Apple's motion design philosophy
export const EASE = {
  smooth: "power2.inOut",
  enter: "power3.out",
  exit: "power3.in",
  bounce: "back.out(1.2)",
  elastic: "elastic.out(1, 0.4)",
  circ: "circ.out",
  expo: "expo.out",
  apple: "cubic-bezier(0.25, 0.1, 0.25, 1.0)",
} as const;

// Duration presets
export const DUR = {
  fast: 0.3,
  normal: 0.6,
  slow: 1.0,
  cinematic: 1.4,
  epic: 2.0,
} as const;

// Stagger config helpers
export const staggerFrom = (amount = 0.08) => ({
  each: amount,
  from: "start" as const,
  ease: EASE.smooth,
});

export const staggerCenter = (amount = 0.08) => ({
  each: amount,
  from: "center" as const,
  ease: EASE.smooth,
});

// Default scroll trigger config
export const scrollConfig = (
  trigger: string | Element,
  options: Partial<{ start: string; end: string; pin: boolean; scrub: number | boolean }>
 = {}
) => ({
  trigger,
  start: options.start ?? "top 85%",
  end: options.end ?? "bottom 20%",
  toggleActions: "play none none reverse",
  ...options,
});

// Hero entrance sequence helper (used in HeroSection)
export interface HeroAnimationTargets {
  badge: Element | null;
  name: Element | null;
  title: Element | null;
  headline: Element | null;
  bio: Element | null;
  ctas: Element | null;
  image: Element | null;
  scrollHint: Element | null;
}

export function buildHeroTimeline(gsap: typeof GSAPType, targets: HeroAnimationTargets) {
  const tl = gsap.timeline({ defaults: { ease: EASE.enter } });

  if (targets.badge) {
    tl.fromTo(targets.badge,
      { opacity: 0, y: 12, scale: 0.95 },
      { opacity: 1, y: 0, scale: 1, duration: DUR.normal }
    );
  }

  if (targets.name) {
    tl.fromTo(targets.name,
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: DUR.slow },
      "-=0.3"
    );
  }

  if (targets.title) {
    tl.fromTo(targets.title,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: DUR.normal },
      "-=0.4"
    );
  }

  if (targets.image) {
    tl.fromTo(targets.image,
      { opacity: 0, scale: 0.94, y: 20 },
      { opacity: 1, scale: 1, y: 0, duration: DUR.cinematic, ease: EASE.smooth },
      "-=0.8"
    );
  }

  if (targets.headline) {
    tl.fromTo(targets.headline,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: DUR.normal },
      "-=0.9"
    );
  }

  if (targets.bio) {
    tl.fromTo(targets.bio,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: DUR.normal },
      "-=0.4"
    );
  }

  if (targets.ctas) {
    tl.fromTo(targets.ctas,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: DUR.normal },
      "-=0.3"
    );
  }

  if (targets.scrollHint) {
    tl.fromTo(targets.scrollHint,
      { opacity: 0 },
      { opacity: 1, duration: DUR.normal },
      "-=0.1"
    );
  }

  return tl;
}
