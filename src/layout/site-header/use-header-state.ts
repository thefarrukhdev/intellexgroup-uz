"use client";

import { useEffect, useState } from "react";
import { HOME_SECTIONS, type HomeSectionId } from "@/config/navigation";
import { pickActiveSection } from "@/lib/active-section";

export type HeaderTone = "dark" | "light";

/** Vertical probe point inside the bar, in CSS pixels. */
const PROBE_Y = 28;
const COMPACT_AFTER = 24;
const HIDE_AFTER = 480;
const DIRECTION_THRESHOLD = 4;
/** How far down the viewport a section must reach to count as the one being read. */
const READING_LINE = 0.4;
/** Pages that belong to a home section, so the menu marks it there too. */
const SECTION_PAGES: readonly (readonly [string, HomeSectionId])[] = [
  ["/work/", "work"],
  ["/team/", "team"],
];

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

function currentSection(pathname: string): HomeSectionId | null {
  if (pathname !== "/") {
    return SECTION_PAGES.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? null;
  }
  const boxes = HOME_SECTIONS.flatMap((id) => {
    const rect = document.getElementById(id)?.getBoundingClientRect();
    return rect ? [{ id, top: rect.top, bottom: rect.bottom }] : [];
  });
  return pickActiveSection(boxes, window.innerHeight * READING_LINE);
}

interface HeaderState {
  tone: HeaderTone;
  /** Scrolled past the very top: draw the bar background. */
  compact: boolean;
  /** Scrolling down far enough: slide the bar away. */
  hidden: boolean;
  /** Menu entry to mark as current. */
  section: HomeSectionId | null;
}

/** Input that means "I am scrolling now". A click is the opposite: it starts a jump. */
const SCROLL_INTENT_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

/**
 * Scroll-driven header state, sampled at most once per frame. The bar slides away only while
 * the visitor scrolls down themselves: after a click (nav button, anchor link, back to top) or
 * on loading a `#hash` URL the page moves on its own, and the bar stays put so the next link
 * is still within reach.
 */
export function useHeaderState(pathname: string): HeaderState {
  const [state, setState] = useState<HeaderState>({
    tone: "dark",
    compact: false,
    hidden: false,
    section: null,
  });

  useEffect(() => {
    let frame = 0;
    let lastY = window.scrollY;
    let userScrolling = false;

    const sample = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      // Read the DOM here, not inside the updater: updaters must stay pure.
      const tone = toneUnderBar();
      const section = currentSection(pathname);
      setState((prev) => {
        let hidden = prev.hidden;
        if (y <= HIDE_AFTER || delta < -DIRECTION_THRESHOLD) hidden = false;
        else if (delta > DIRECTION_THRESHOLD && userScrolling) hidden = true;
        const next = { tone, compact: y > COMPACT_AFTER, hidden, section };
        return next.tone === prev.tone &&
          next.compact === prev.compact &&
          next.hidden === prev.hidden &&
          next.section === prev.section
          ? prev
          : next;
      });
      lastY = y;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sample);
    };

    const startScrolling = () => {
      userScrolling = true;
    };
    const startJump = () => {
      userScrolling = false;
    };

    schedule();
    SCROLL_INTENT_EVENTS.forEach((type) =>
      window.addEventListener(type, startScrolling, { passive: true }),
    );
    // Capture phase: runs before any handler that begins the programmatic scroll.
    window.addEventListener("click", startJump, true);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      SCROLL_INTENT_EVENTS.forEach((type) => window.removeEventListener(type, startScrolling));
      window.removeEventListener("click", startJump, true);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return state;
}
