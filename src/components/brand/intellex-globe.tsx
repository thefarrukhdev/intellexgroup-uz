"use client";

import { useEffect, useRef } from "react";
import { GLOBE, globeDots } from "@/components/brand/globe-geometry";
import { observeCanvasLifecycle, prefersReducedMotion } from "@/lib/canvas";

/**
 * The INTELLEX mark: a slowly spinning halftone globe on a canvas. It pauses
 * off-screen and in hidden tabs, and draws one still frame for reduced motion.
 */
export function IntellexGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = prefersReducedMotion();
    let size = 0;
    let dpr = 1;
    let rotation = GLOBE.restRotationY;
    let lastTime = 0;
    let frame = 0;
    let active = true;

    const draw = () => {
      if (size <= 0) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      for (const dot of globeDots(size, rotation)) {
        // Rotate each ellipse about its own centre without save/restore.
        ctx.setTransform(
          dpr * Math.cos(dot.angle),
          dpr * Math.sin(dot.angle),
          -dpr * Math.sin(dot.angle),
          dpr * Math.cos(dot.angle),
          dpr * dot.cx,
          dpr * dot.cy,
        );
        ctx.beginPath();
        ctx.ellipse(0, 0, dot.rx, dot.ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dot.r}, ${dot.g}, ${dot.b}, ${dot.alpha.toFixed(3)})`;
        ctx.fill();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    const loop = (now: number) => {
      frame = 0;
      if (!active) return;
      // Time-based spin: same speed on 60 Hz and 120 Hz screens.
      const delta = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0;
      lastTime = now;
      rotation += GLOBE.spinPerSecond * delta;
      draw();
      frame = requestAnimationFrame(loop);
    };

    const stop = observeCanvasLifecycle(canvas, canvas, {
      onResize: (viewport) => {
        size = Math.min(viewport.width, viewport.height);
        dpr = viewport.dpr;
        if (reduced) draw();
      },
      onVisibilityChange: (visible) => {
        active = visible;
        if (visible && !reduced && !frame) {
          lastTime = 0;
          frame = requestAnimationFrame(loop);
        }
      },
    });

    if (reduced) draw();
    else frame = requestAnimationFrame(loop);

    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none block h-full w-full"
    />
  );
}
