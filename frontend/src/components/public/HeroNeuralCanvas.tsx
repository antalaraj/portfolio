"use client";

import { useEffect, useRef } from "react";
import { matchesDesktopCinematic, prefersReducedMotion } from "@/lib/deviceCapabilities";

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: "blue" | "indigo";
}

interface HeroNeuralCanvasProps {
  sectionRef: React.RefObject<HTMLElement | null>;
}

/**
 * Interactive lightweight 2D neural-network particle field.
 * Pauses automatically outside the viewport or under reduced motion preferences.
 */
export function HeroNeuralCanvas({ sectionRef }: HeroNeuralCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = sectionRef.current;
    if (!canvas || !host) return;
    if (prefersReducedMotion()) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;
    const isDesktopFine = matchesDesktopCinematic();
    const nodeCount = isDesktopFine ? 38 : 18;
    const maxDist = isDesktopFine ? 145 : 105;

    const pointer = { x: -9999, y: -9999, active: false };
    let nodes: NodePoint[] = [];

    const seedNodes = () => {
      nodes = Array.from({ length: nodeCount }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isDesktopFine ? 0.34 : 0.22),
        vy: (Math.random() - 0.5) * (isDesktopFine ? 0.34 : 0.22),
        r: idx % 5 === 0 ? 2.1 : 1.35,
        hue: idx % 3 === 0 ? "indigo" : "blue",
      }));
    };

    const resize = () => {
      const prevWidth = width;
      const prevHeight = height;
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (nodes.length === 0) {
        seedNodes();
      } else if (prevWidth > 0 && prevHeight > 0) {
        const sx = width / prevWidth;
        const sy = height / prevHeight;
        for (const n of nodes) {
          n.x = Math.min(width, Math.max(0, n.x * sx));
          n.y = Math.min(height, Math.max(0, n.y * sy));
        }
      }
    };

    resize();

    const draw = () => {
      rafId = 0;
      if (!isVisible || document.visibilityState === "hidden") return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        n.x = Math.max(0, Math.min(width, n.x));
        n.y = Math.max(0, Math.min(height, n.y));

        if (pointer.active && isDesktopFine) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 25600 && distSq > 4) {
            const factor = (1 - Math.sqrt(distSq) / 160) * 0.014;
            n.x += dx * factor;
            n.y += dy * factor;
          }
        }
      }

      // Draw synoptic edges
      const maxDistSq = maxDist * maxDist;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < maxDistSq) {
            const alpha = (1 - Math.sqrt(dSq) / maxDist) * 0.14;
            ctx.strokeStyle = `rgba(37, 99, 235, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (pointer.active && isDesktopFine) {
          const pdx = a.x - pointer.x;
          const pdy = a.y - pointer.y;
          const pSq = pdx * pdx + pdy * pdy;
          if (pSq < maxDistSq) {
            const pAlpha = (1 - Math.sqrt(pSq) / maxDist) * 0.24;
            ctx.strokeStyle = `rgba(79, 70, 229, ${pAlpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.fillStyle = n.hue === "indigo" ? "rgba(79, 70, 229, 0.34)" : "rgba(37, 99, 235, 0.32)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (!rafId && isVisible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    observer.observe(host);

    const onMove = (e: MouseEvent) => {
      if (!isDesktopFine) return;
      const rect = host.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible" && isVisible) startLoop();
      else stopLoop();
    };

    let orientationTimer = 0;
    const onOrientation = () => {
      if (orientationTimer) window.clearTimeout(orientationTimer);
      orientationTimer = window.setTimeout(resize, 120);
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("orientationchange", onOrientation, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (isDesktopFine) {
      host.addEventListener("mousemove", onMove, { passive: true });
      host.addEventListener("mouseleave", onLeave, { passive: true });
    }

    startLoop();

    return () => {
      stopLoop();
      if (orientationTimer) window.clearTimeout(orientationTimer);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", onOrientation);
      document.removeEventListener("visibilitychange", onVisibility);
      if (isDesktopFine) {
        host.removeEventListener("mousemove", onMove);
        host.removeEventListener("mouseleave", onLeave);
      }
    };
  }, [sectionRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-85"
    />
  );
}
