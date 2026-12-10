"use client";

import { scrollToTarget } from "@/components/motion/smooth-scroll";

export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => scrollToTarget(0)}
      className="link-draw cursor-pointer self-start uppercase tracking-[0.08em] sm:self-auto"
    >
      ↑ {label}
    </button>
  );
}
