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

/** Smoothly scrolls to an element or absolute offset (px), shifted by `offset`. */
export function scrollToTarget(target: HTMLElement | number, offset = 0): void {
  if (scroller) {
    scroller.scrollTo(target, { offset, duration: 1.4 });
    return;
  }
  const top =
    typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY;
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
