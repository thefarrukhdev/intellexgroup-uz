"use client";

import { useEffect, useRef } from "react";

interface SpherePoint {
  x: number;
  y: number;
  z: number;
  isSamarkand?: boolean;
}

function buildFibonacciSphere(count: number): SpherePoint[] {
  const points: SpherePoint[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    points.push({
      x: Math.cos(theta) * radiusAtY,
      y,
      z: Math.sin(theta) * radiusAtY,
    });
  }

  // Samarkand approximate latitude ~39.65° N, longitude ~66.96° E
  const lat = (39.65 * Math.PI) / 180;
  const lon = (66.96 * Math.PI) / 180;
  points.push({
    x: Math.cos(lat) * Math.cos(lon),
    y: -Math.sin(lat),
    z: Math.cos(lat) * Math.sin(lon),
    isSamarkand: true,
  });

  return points;
}

export function HalftoneGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const points = buildFibonacciSphere(420);
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    let rotY = 0.5;
    let rotX = 0.22;
    let targetTiltX = 0.22;
    let targetTiltY = 0;
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        rotY += dx * 0.008;
        targetTiltX = Math.max(-0.7, Math.min(0.7, targetTiltX + dy * 0.006));
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
      } else if (rect.width > 0 && rect.height > 0) {
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetTiltY = nx * 0.35;
        targetTiltX = 0.22 + ny * 0.28;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    const drawFrame = () => {
      if (width > 0 && height > 0) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        if (!reducedMotion && !isDragging) {
          rotY += 0.0028;
        }
        rotX += (targetTiltX - rotX) * 0.08;
        const effectiveRotY = rotY + targetTiltY;

        const cosY = Math.cos(effectiveRotY);
        const sinY = Math.sin(effectiveRotY);
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);

        const cx = width / 2;
        const cy = height / 2;
        const radius = Math.min(width, height) * 0.39;

        // Subtle crisp equatorial orbit ring
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.07, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(96, 165, 250, 0.14)";
        ctx.lineWidth = 1;
        ctx.stroke();

        const projected = points
          .map((pt) => {
            const x1 = pt.x * cosY - pt.z * sinY;
            const z1 = pt.x * sinY + pt.z * cosY;
            const y2 = pt.y * cosX - z1 * sinX;
            const z2 = pt.y * sinX + z1 * cosX;

            const perspective = 2.6 / (2.6 - z2 * 0.75);
            return {
              sx: cx + x1 * radius * perspective,
              sy: cy + y2 * radius * perspective,
              z: z2,
              perspective,
              isSamarkand: pt.isSamarkand,
            };
          })
          .sort((a, b) => a.z - b.z);

        for (const p of projected) {
          const depth = (p.z + 1) / 2; // 0 (back) -> 1 (front)
          if (p.isSamarkand) {
            if (p.z > -0.15) {
              ctx.beginPath();
              ctx.arc(p.sx, p.sy, 7.5 * p.perspective, 0, Math.PI * 2);
              ctx.strokeStyle = "rgba(96, 165, 250, 0.55)";
              ctx.lineWidth = 1.5;
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(p.sx, p.sy, 3.6 * p.perspective, 0, Math.PI * 2);
              ctx.fillStyle = "#ffffff";
              ctx.fill();
            }
            continue;
          }

          const dotSize = (0.7 + Math.pow(depth, 1.5) * 3.1) * p.perspective;
          const alpha = 0.08 + Math.pow(depth, 1.35) * 0.88;

          ctx.beginPath();
          ctx.arc(p.sx, p.sy, dotSize, 0, Math.PI * 2);
          ctx.fillStyle =
            depth > 0.62
              ? `rgba(59, 130, 246, ${alpha.toFixed(3)})`
              : `rgba(6, 91, 248, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 3D halftone globe centered on Samarkand"
      className="h-[310px] w-full cursor-grab active:cursor-grabbing touch-none sm:h-[380px] lg:h-[420px]"
    />
  );
}
