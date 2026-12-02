"use client";

import { useRef, useState, useEffect, ReactNode } from "react";
import {
  shouldEnableDesktopMotion,
  subscribeDesktopMotionCapability,
} from "@/lib/deviceCapabilities";

interface ProjectTiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

const NEUTRAL_TILT = { rx: 0, ry: 0, px: 50, py: 50, active: false };

/**
 * Interactive 3D tilt & pointer-glare wrapper for project archive cards.
 * Restricted strictly to `(min-width: 1024px) and (hover: hover) and (pointer: fine)`
 * with reduced-motion and orientation change safety.
 */
export function ProjectTiltCard({
  children,
  className = "",
  maxTilt = 3.2,
}: ProjectTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const canTiltRef = useRef(false);
  const [tilt, setTilt] = useState(NEUTRAL_TILT);

  useEffect(() => {
    canTiltRef.current = shouldEnableDesktopMotion();
    return subscribeDesktopMotionCapability((enabled) => {
      canTiltRef.current = enabled;
      if (!enabled) {
        setTilt(NEUTRAL_TILT);
      }
    });
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTiltRef.current || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - yPct) * (maxTilt * 2);
    const ry = (xPct - 0.5) * (maxTilt * 2);
    setTilt({
      rx: Number(rx.toFixed(2)),
      ry: Number(ry.toFixed(2)),
      px: Math.round(xPct * 100),
      py: Math.round(yPct * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    if (!canTiltRef.current) return;
    setTilt(NEUTRAL_TILT);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        tilt.active
          ? {
              transform: `perspective(960px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-3px)`,
              transition: "transform 140ms cubic-bezier(0.22, 1, 0.36, 1)",
              willChange: "transform",
            }
          : {
              transform: "perspective(960px) rotateX(0deg) rotateY(0deg) translateY(0px)",
              transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
            }
      }
      className={className}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-2xl transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${tilt.px}% ${tilt.py}%, rgba(37,99,235,0.08), transparent 65%)`,
        }}
      />
      {children}
    </div>
  );
}
