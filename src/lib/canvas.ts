export interface CanvasViewport {
  width: number;
  height: number;
  dpr: number;
}

export interface CanvasLoopCallbacks {
  onResize: (viewport: CanvasViewport) => void;
  onVisibilityChange: (active: boolean) => void;
}

/**
 * Attaches HiDPI ResizeObserver, IntersectionObserver, and tab visibility tracking
 * so canvas animations stay crisp on resize and pause automatically offscreen.
 */
export function observeCanvasLifecycle(
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  { onResize, onVisibilityChange }: CanvasLoopCallbacks,
): () => void {
  let inViewport = true;
  let tabActive = document.visibilityState !== "hidden";

  const emitVisibility = () => {
    onVisibilityChange(inViewport && tabActive);
  };

  const handleResize = () => {
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = rect.width;
    const height = rect.height;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    onResize({ width, height, dpr });
  };

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  handleResize();

  const intersectionObserver = new IntersectionObserver((entries) => {
    inViewport = entries.some((entry) => entry.isIntersecting);
    emitVisibility();
  });
  intersectionObserver.observe(container);

  const handleVisibility = () => {
    tabActive = document.visibilityState !== "hidden";
    emitVisibility();
  };
  document.addEventListener("visibilitychange", handleVisibility);

  return () => {
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    document.removeEventListener("visibilitychange", handleVisibility);
  };
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false)
  );
}
