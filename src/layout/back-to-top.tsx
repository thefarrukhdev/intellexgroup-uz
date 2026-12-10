"use client";

import { scrollToTarget } from "@/lib/scroll";

export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => scrollToTarget(0)}
      className="cursor-pointer self-start link-draw tracking-[0.08em] uppercase sm:self-auto"
    >
      ↑ {label}
    </button>
  );
}
