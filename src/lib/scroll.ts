/**
 * Programmatic scrolling that cooperates with the optional inertial scroller.
 * The scroller registers itself here, so callers never import the component.
 */

interface InertialScroller {
  scrollTo(
    target: HTMLElement | number,
    options: { offset?: number; duration?: number; immediate?: boolean },
  ): void;
  stop(): void;
  start(): void;
}

let scroller: InertialScroller | null = null;

/** Called by the scroller component on mount; returns the matching unregister. */
export function registerScroller(instance: InertialScroller): () => void {
  scroller = instance;
  return () => {
    if (scroller === instance) scroller = null;
  };
}

/**
 * Smoothly scrolls to an element or absolute offset (px), shifted by `offset`. An element stops
 * `scroll-margin-top` short of the viewport top on both paths (Lenis does the same), so a CSS
 * margin on the target is the only place to ask for a gap under the fixed header.
 */
export function scrollToTarget(target: HTMLElement | number, offset = 0): void {
  if (scroller) {
    scroller.scrollTo(target, { offset, duration: 1.4 });
    return;
  }
  let top: number;
  if (typeof target === "number") {
    top = target;
  } else {
    const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop);
    top = target.getBoundingClientRect().top + window.scrollY - (Number.isNaN(margin) ? 0 : margin);
  }
  window.scrollTo({ top: top + offset, behavior: "smooth" });
}

/** Jumps to the top without animation (route changes). */
export function resetScroll(): void {
  if (scroller) scroller.scrollTo(0, { immediate: true });
}

/** Freezes inertial scrolling while an overlay (dialog, menu) is open. */
export function setScrollPaused(paused: boolean): void {
  if (!scroller) return;
  if (paused) scroller.stop();
  else scroller.start();
}

const POSITION_KEY = "intellex:scroll-anchor";

interface ScrollAnchor {
  id: string;
  /** Pixels the section top sits above the viewport top. */
  delta: number;
}

/**
 * Remembers which section is at the top of the viewport, so a language switch
 * (which remounts the document) can return to the same place. Section-relative
 * rather than absolute: translated copy has a different height.
 */
export function rememberScrollAnchor(): void {
  const sections = document.querySelectorAll<HTMLElement>("main [id]");
  let anchor: ScrollAnchor | null = null;
  for (const el of sections) {
    const top = el.getBoundingClientRect().top;
    if (top > 1) break;
    anchor = { id: el.id, delta: -top };
  }
  try {
    if (anchor) sessionStorage.setItem(POSITION_KEY, JSON.stringify(anchor));
    else sessionStorage.removeItem(POSITION_KEY);
  } catch {
    // Storage blocked: the switch still works, it just starts at the top.
  }
}

/** Jumps back to the remembered section; false when nothing was remembered. */
export function restoreScrollAnchor(): boolean {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(POSITION_KEY);
    sessionStorage.removeItem(POSITION_KEY);
  } catch {
    return false;
  }
  if (!raw) return false;
  try {
    const { id, delta } = JSON.parse(raw) as ScrollAnchor;
    const el = document.getElementById(id);
    if (!el || !Number.isFinite(delta)) return false;
    const top = el.getBoundingClientRect().top + window.scrollY + delta;
    if (scroller) scroller.scrollTo(top, { immediate: true });
    else window.scrollTo({ top, behavior: "instant" });
    return true;
  } catch {
    return false;
  }
}
