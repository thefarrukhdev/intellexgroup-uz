"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

export function SpotlightCard({ children, className }: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const updatePointer = (event: PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || event.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--sc-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--sc-y", `${event.clientY - rect.top}px`);
    el.dataset.active = "true";
  };

  const clearPointer = () => {
    const el = cardRef.current;
    if (!el) return;
    delete el.dataset.active;
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={updatePointer}
      onPointerLeave={clearPointer}
      className={cn("spotlight-card", className)}
    >
      <div aria-hidden="true" className="spotlight-card__edge" />
      <div aria-hidden="true" className="spotlight-card__sheen" />
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}
