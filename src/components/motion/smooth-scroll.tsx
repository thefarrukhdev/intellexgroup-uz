"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { usePathname } from "@/i18n/navigation";
import { prefersReducedMotion } from "@/lib/canvas";
import { registerScroller, resetScroll, restoreScrollAnchor } from "@/lib/scroll";

/**
 * Inertial scrolling on fine-pointer devices only. Touch devices keep native
 * momentum; reduced-motion users keep native scrolling.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;

    const lenis = new Lenis({
      lerp: 0.11,
      wheelMultiplier: 0.9,
      // Hash links honour a target's `scroll-margin-top`, like every other scroll path.
      anchors: true,
      autoRaf: true,
    });
    const unregister = registerScroller(lenis);

    return () => {
      unregister();
      lenis.destroy();
    };
  }, []);

  // New route: start at the top unless navigating to a hash, or returning
  // from a language switch to the section the visitor was reading.
  useEffect(() => {
    if (restoreScrollAnchor()) return;
    if (!window.location.hash) resetScroll();
  }, [pathname]);

  return null;
}
