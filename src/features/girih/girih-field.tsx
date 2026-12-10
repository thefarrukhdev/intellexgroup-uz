"use client";

import { useEffect, useRef } from "react";
import { observeCanvasLifecycle, prefersReducedMotion } from "@/lib/canvas";
import { GirihPattern } from "@/features/girih/girih-pattern";
import { createLamp } from "@/features/girih/lamp";
import {
  GIRIH_CONTEXT_ATTRIBUTES,
  createGirihRenderer,
  type GirihRenderer,
} from "@/features/girih/renderer";
import { createReadoutThrottle, sceneAt } from "@/features/girih/scene";
import { cn } from "@/lib/cn";

const MAX_DPR = 1.75;

interface GirihFieldProps {
  className?: string;
  /** Receives a short live description of the geometry, ~6×/second. */
  onReadout?: (text: string) => void;
}

/** 0 while the field is fully in view, 1 once it has scrolled out the top. */
function scrollProgress(element: HTMLElement): number {
  const rect = element.getBoundingClientRect();
  if (rect.height <= 0) return 0;
  return Math.min(1, Math.max(0, -rect.top / rect.height));
}

/**
 * Live WebGL2 girih lattice. Falls back to a static SVG pattern when WebGL2 is
 * unavailable or the context is lost; renders a single still frame when the
 * user prefers reduced motion.
 */
export function GirihField({ className, onReadout }: GirihFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef(onReadout);

  useEffect(() => {
    readoutRef.current = onReadout;
  }, [onReadout]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const fallback = fallbackRef.current;
    if (!container || !canvas || !fallback) return;

    // Swap to the static SVG lattice; a DOM toggle, not React state.
    const showFallback = () => {
      canvas.hidden = true;
      fallback.hidden = false;
    };

    const gl = canvas.getContext("webgl2", GIRIH_CONTEXT_ATTRIBUTES);
    if (!gl) {
      showFallback();
      return;
    }

    let renderer: GirihRenderer;
    try {
      renderer = createGirihRenderer(gl);
    } catch (error) {
      console.error("[girih-field]", error);
      showFallback();
      return;
    }

    const reduced = prefersReducedMotion();
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const lamp = createLamp({ autonomous: !reduced });
    const start = performance.now();

    let width = 1;
    let height = 1;
    let dpr = 1;
    let running = false;
    let disposed = false;
    let raf = 0;
    const nextReadout = createReadoutThrottle();

    const draw = (now: number) => {
      const exit = scrollProgress(container);
      const { time, inner, reveal } = sceneAt(now - start, exit, reduced);
      const light = lamp.step(now, time, width, height);
      renderer.draw({
        width,
        height,
        dpr,
        time,
        inner,
        reveal,
        exit,
        lamp: reduced ? { ...light, on: 0 } : light,
      });

      const report = readoutRef.current;
      const text = report ? nextReadout(now, inner) : null;
      if (report && text !== null) report(text);
    };

    // Set once the GPU drops the context; nothing may draw after that.
    let lost = false;

    const loop = (now: number) => {
      if (!running || disposed || lost) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const setRunning = (active: boolean) => {
      if (lost) return;
      if (reduced) {
        draw(performance.now());
        return;
      }
      if (active && !running) {
        running = true;
        raf = requestAnimationFrame(loop);
      } else if (!active && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const detachLifecycle = observeCanvasLifecycle(container, canvas, {
      onResize: (viewport) => {
        // Re-apply with our own DPR cap (the helper caps at 2).
        dpr = Math.min(viewport.dpr, MAX_DPR);
        width = viewport.width;
        height = viewport.height;
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
        lamp.home(width, height);
        if (!lost && (reduced || !running)) draw(performance.now());
      },
      onVisibilityChange: setRunning,
    });

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer || event.pointerType !== "mouse") return;
      const rect = container.getBoundingClientRect();
      const y = event.clientY - rect.top;
      if (y < 0 || y > rect.height) {
        lamp.dim();
        return;
      }
      lamp.pointTo(event.clientX - rect.left, y, performance.now());
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setRunning(false);
      lost = true;
      showFallback();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      detachLifecycle();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div ref={fallbackRef} hidden>
        <GirihPattern className="text-paper" />
      </div>
    </div>
  );
}
