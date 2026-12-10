"use client";

import { useEffect, useState } from "react";

export type HeaderTone = "dark" | "light";

/** Vertical probe point inside the bar, in CSS pixels. */
const PROBE_Y = 28;
const COMPACT_AFTER = 24;
const HIDE_AFTER = 480;
const DIRECTION_THRESHOLD = 4;

/** Tone of the nearest `[data-tone]` section under the bar (the bar itself excluded). */
function toneUnderBar(): HeaderTone {
  for (const el of document.elementsFromPoint(window.innerWidth / 2, PROBE_Y)) {
    const host = el.closest<HTMLElement>("[data-tone]");
    if (host && !host.closest("[data-site-header]")) {
      return host.dataset.tone === "dark" ? "dark" : "light";
    }
  }
  return "light";
}

interface HeaderState {
  tone: HeaderTone;
  /** Scrolled past the very top: draw the bar background. */
  compact: boolean;
  /** Scrolling down far enough: slide the bar away. */
  hidden: boolean;
}

/** Scroll-driven header state, sampled at most once per frame. */
export function useHeaderState(resetKey: string): HeaderState {
  const [state, setState] = useState<HeaderState>({ tone: "dark", compact: false, hidden: false });

  useEffect(() => {
    let frame = 0;
    let lastY = window.scrollY;

    const sample = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      // Read the DOM here, not inside the updater: updaters must stay pure.
      const tone = toneUnderBar();
      setState((prev) => {
        let hidden = prev.hidden;
        if (y <= HIDE_AFTER || delta < -DIRECTION_THRESHOLD) hidden = false;
        else if (delta > DIRECTION_THRESHOLD) hidden = true;
        const next = { tone, compact: y > COMPACT_AFTER, hidden };
        return next.tone === prev.tone &&
          next.compact === prev.compact &&
          next.hidden === prev.hidden
          ? prev
          : next;
      });
      lastY = y;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sample);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [resetKey]);

  return state;
}
