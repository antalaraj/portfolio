/**
 * Animation utilities — Apple-inspired cinematic scroll system
 * Uses GSAP + ScrollTrigger with proper cleanup patterns
 */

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

// Duration presets tuned for responsive engineering UI
export const DUR = {
  micro: 0.2,
  fast: 0.3,
  normal: 0.55,
  slow: 0.9,
  cinematic: 1.2,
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
  options: Partial<{ start: string; end: string; pin: boolean; scrub: number | boolean }> = {}
) => ({
  trigger,
  start: options.start ?? "top 85%",
  end: options.end ?? "bottom 20%",
  toggleActions: "play none none reverse",
  ...options,
});
