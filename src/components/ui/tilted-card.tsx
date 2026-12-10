"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TiltedCardProps {
  children: ReactNode;
  maxTiltDeg?: number;
  scale?: number;
  tone?: "light" | "dark";
  className?: string;
}

export function TiltedCard({
  children,
  maxTiltDeg = 6,
  scale = 1.01,
  tone = "light",
  className,
}: TiltedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || event.pointerType === "touch") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 2 * maxTiltDeg;
    const ry = (px - 0.5) * 2 * maxTiltDeg;

    el.style.setProperty("--tc-rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--tc-ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--tc-scale", String(scale));
    el.style.setProperty("--tc-gx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--tc-gy", `${(py * 100).toFixed(1)}%`);
    el.dataset.active = "true";
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--tc-rx", "0deg");
    el.style.setProperty("--tc-ry", "0deg");
    el.style.setProperty("--tc-scale", "1");
    delete el.dataset.active;
  };

  return (
    <div style={{ perspective: "1100px" }}>
      <div
        ref={cardRef}
        data-tone={tone}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={cn("tilted-card", className)}
      >
        <div aria-hidden="true" className="tilted-card__glare" />
        <div className="relative z-[1]">{children}</div>
      </div>
    </div>
  );
}
