"use client";

import { useRef, ReactNode, MouseEvent } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  download?: string | boolean;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  "aria-label"?: string;
}

/**
 * Restrained desktop magnetic interaction.
 * Automatically disabled on touch devices and when prefers-reduced-motion is set.
 */
export function MagneticButton({
  children,
  className,
  strength = 0.22,
  href,
  target,
  rel,
  download,
  onClick,
  type = "button",
  disabled,
  "aria-label": ariaLabel,
}: MagneticButtonProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(hover: none)").matches;
    if (prefersReduced || isTouch) return;

    const el = wrapperRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-10, Math.min(10, (e.clientX - cx) * strength));
    const dy = Math.max(-8, Math.min(8, (e.clientY - cy) * strength));

    el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    el.style.transition = "transform 0.14s cubic-bezier(0.25, 0.1, 0.25, 1)";
  };

  const handleMouseLeave = () => {
    const el = wrapperRef.current;
    if (!el) return;
    el.style.transform = "translate3d(0, 0, 0)";
    el.style.transition = "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)";
  };

  if (href) {
    const isInternal = href.startsWith("/") && !download && !target;
    return (
      <div
        ref={wrapperRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="inline-flex"
      >
        {isInternal ? (
          <Link href={href} className={cn(className)} aria-label={ariaLabel} onClick={onClick}>
            {children}
          </Link>
        ) : (
          <a
            href={href}
            target={target}
            rel={rel}
            download={download}
            className={cn(className)}
            aria-label={ariaLabel}
            onClick={onClick}
          >
            {children}
          </a>
        )}
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-flex"
    >
      <button
        type={type}
        suppressHydrationWarning
        disabled={disabled}
        onClick={onClick}
        className={cn(className)}
        aria-label={ariaLabel}
      >
        {children}
      </button>
    </div>
  );
}
