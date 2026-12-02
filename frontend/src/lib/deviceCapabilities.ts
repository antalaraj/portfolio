"use client";

/**
 * Shared device capability queries so responsive CSS, GSAP ScrollTrigger pinning,
 * Lenis smooth scrolling, parallax, and hover tilt follow one deterministic contract.
 *
 * Desktop cinematic mode strictly requires:
 *   (min-width: 1024px) and (hover: hover) and (pointer: fine)
 *
 * Touch-oriented tablets (standard iPad portrait 768x1024, iPad landscape 1024x768,
 * large tablet 1180x820) fail `(hover: hover) and (pointer: fine)` and use native
 * touch scrolling with stacked card UI.
 */
export const DESKTOP_CINEMATIC_MEDIA =
  "(min-width: 1024px) and (hover: hover) and (pointer: fine)";

export const REDUCED_MOTION_MEDIA = "(prefers-reduced-motion: reduce)";

export function matchesDesktopCinematic(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(DESKTOP_CINEMATIC_MEDIA).matches;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_MEDIA).matches;
}

export function shouldEnableDesktopMotion(): boolean {
  return matchesDesktopCinematic() && !prefersReducedMotion();
}

function addMediaListener(
  mql: MediaQueryList,
  handler: () => void
): () => void {
  if (typeof mql.addEventListener === "function") {
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }
  const legacyMql = mql as MediaQueryList & {
    addListener?: (cb: () => void) => void;
    removeListener?: (cb: () => void) => void;
  };
  legacyMql.addListener?.(handler);
  return () => legacyMql.removeListener?.(handler);
}

/**
 * Subscribes to desktop cinematic capability + reduced motion + orientation changes.
 * Returns an unsubscribe cleanup function.
 */
export function subscribeDesktopMotionCapability(
  onChange: (enabled: boolean) => void
): () => void {
  if (typeof window === "undefined") return () => {};

  const desktopMql = window.matchMedia(DESKTOP_CINEMATIC_MEDIA);
  const reducedMql = window.matchMedia(REDUCED_MOTION_MEDIA);

  let rafId = 0;
  const notify = () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      onChange(desktopMql.matches && !reducedMql.matches);
    });
  };

  const cleanupDesktop = addMediaListener(desktopMql, notify);
  const cleanupReduced = addMediaListener(reducedMql, notify);
  window.addEventListener("orientationchange", notify, { passive: true });

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    cleanupDesktop();
    cleanupReduced();
    window.removeEventListener("orientationchange", notify);
  };
}
