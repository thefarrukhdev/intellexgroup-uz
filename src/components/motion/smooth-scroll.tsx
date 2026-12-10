"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { usePathname } from "@/i18n/navigation";
import { prefersReducedMotion } from "@/lib/canvas";

let instance: Lenis | null = null;

/** Scrolls to an element or offset through Lenis when it is active. */
export function scrollToTarget(target: HTMLElement | number, offset = 0): void {
  if (instance) {
    instance.scrollTo(target, { offset, duration: 1.4 });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target + offset, behavior: "smooth" });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

/**
 * Inertial scrolling on fine-pointer devices only. Touch devices keep native
 * momentum; reduced-motion users keep native scrolling.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const lenis = new Lenis({
      lerp: 0.11,
      wheelMultiplier: 0.9,
      anchors: { offset: -72 },
      autoRaf: true,
    });
    instance = lenis;

    return () => {
      lenis.destroy();
      if (instance === lenis) instance = null;
    };
  }, []);

  // New route: start at the top unless navigating to a hash.
  useEffect(() => {
    if (window.location.hash) return;
    if (instance) instance.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}

/** Pauses inertial scrolling while an overlay is open. */
export function setSmoothScrollPaused(paused: boolean): void {
  if (!instance) return;
  if (paused) instance.stop();
  else instance.start();
}
