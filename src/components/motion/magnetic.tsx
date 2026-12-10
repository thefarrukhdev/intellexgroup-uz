"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/canvas";
import { cn } from "@/lib/cn";

interface MagneticProps {
  children: ReactNode;
  /** Share of the pointer offset the content follows (0–1). */
  strength?: number;
  /** Distance in px outside the box within which the pull starts. */
  radius?: number;
  /** Upper bound of the displacement in px. */
  maxOffset?: number;
  className?: string;
}

const EASE = 0.16;
const REST = 0.05;

/**
 * Pulls its content toward a nearby mouse pointer and springs back when it
 * leaves (after React Bits' Magnet). Mouse only; inert for touch and reduced
 * motion. The animation frame loop runs only while the content is moving.
 */
export function Magnetic({
  children,
  strength = 0.28,
  radius = 90,
  maxOffset = 14,
  className,
}: MagneticProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const inner = innerRef.current;
    if (!wrapper || !inner) return;
    if (prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;

    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;

    const frame = () => {
      x += (tx - x) * EASE;
      y += (ty - y) * EASE;
      const settled = Math.abs(tx - x) < REST && Math.abs(ty - y) < REST;
      if (settled) {
        x = tx;
        y = ty;
      }
      inner.style.transform =
        x === 0 && y === 0 ? "" : `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      raf = settled ? 0 : requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = wrapper.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const outside = Math.hypot(
        Math.max(0, Math.abs(dx) - rect.width / 2),
        Math.max(0, Math.abs(dy) - rect.height / 2),
      );
      const pull = outside >= radius ? 0 : 1 - outside / radius;
      const nx = dx * strength * pull;
      const ny = dy * strength * pull;
      const length = Math.hypot(nx, ny);
      const scale = length > maxOffset ? maxOffset / length : 1;
      const nextX = nx * scale;
      const nextY = ny * scale;
      if (nextX === tx && nextY === ty) return;
      tx = nextX;
      ty = nextY;
      wake();
    };

    const release = () => {
      tx = 0;
      ty = 0;
      wake();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    window.addEventListener("blur", release);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", release);
      window.removeEventListener("blur", release);
      inner.style.transform = "";
    };
  }, [strength, radius, maxOffset]);

  return (
    <span ref={wrapperRef} className={cn("inline-block", className)}>
      <span ref={innerRef} className="block will-change-transform">
        {children}
      </span>
    </span>
  );
}
