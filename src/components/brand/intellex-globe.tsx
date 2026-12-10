"use client";

import { useEffect, useRef } from "react";
import { observeCanvasLifecycle, prefersReducedMotion } from "@/lib/canvas";
import { cn } from "@/lib/utils";

export interface IntellexGlobeProps {
  variant?: "hero" | "mark";
  hubLabel?: string;
  className?: string;
}

interface GlobeCell {
  x: number;
  y: number;
  z: number;
  isHub?: boolean;
}

function buildLogoSphere(
  latRings: number,
  maxLon: number,
  includeHub: boolean,
): GlobeCell[] {
  const cells: GlobeCell[] = [];

  for (let i = 1; i < latRings; i++) {
    const phi = (i / latRings) * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    const lonCount = Math.max(8, Math.round(sinPhi * maxLon));

    for (let j = 0; j < lonCount; j++) {
      const theta = (j / lonCount) * Math.PI * 2;
      cells.push({
        x: sinPhi * Math.cos(theta),
        y: -cosPhi,
        z: sinPhi * Math.sin(theta),
      });
    }
  }

  if (includeHub) {
    const lat = (39.6542 * Math.PI) / 180;
    const lon = (66.9597 * Math.PI) / 180;
    cells.push({
      x: Math.cos(lat) * Math.cos(lon),
      y: -Math.sin(lat),
      z: Math.cos(lat) * Math.sin(lon),
      isHub: true,
    });
  }

  return cells;
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

export function IntellexGlobe({
  variant = "hero",
  hubLabel = "Samarqand HQ",
  className,
}: IntellexGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isMark = variant === "mark";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const latRings = isMark ? 8 : 11;
    const maxLon = isMark ? 16 : 24;
    const radiusFactor = isMark ? 0.46 : 0.41;
    const interactive = !isMark;

    const cells = buildLogoSphere(latRings, maxLon, !isMark);
    const reduceMotion = prefersReducedMotion();

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isActive = true;

    let rotY = -0.82;
    let rotX = isMark ? 0.12 : 0.14;
    let targetRotX = rotX;
    let velY = 0;
    let hoverTiltX = 0;
    let hoverTiltY = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let pulsePhase = 0;

    // Directional studio key light aligned left-front matching INTELLEX's brand mark
    const lx = -0.64;
    const ly = -0.14;
    const lz = 0.755;

    const drawFrame = () => {
      if (width > 0 && height > 0) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        if (!isDragging) {
          if (Math.abs(velY) > 0.0002) {
            rotY += velY;
            velY *= 0.94;
          } else if (!reduceMotion) {
            rotY += isMark ? 0.0055 : 0.003;
          }
        }

        const desiredX = targetRotX + hoverTiltX;
        rotX += (desiredX - rotX) * 0.09;
        const effectiveRotY = rotY + hoverTiltY;
        if (!reduceMotion) {
          pulsePhase = (pulsePhase + 0.03) % (Math.PI * 2);
        }

        const cosY = Math.cos(effectiveRotY);
        const sinY = Math.sin(effectiveRotY);
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);

        const cx = width / 2;
        const cy = height / 2;
        const radius = Math.min(width, height) * radiusFactor;

        const projected = cells
          .map((cell) => {
            const x1 = cell.x * cosY - cell.z * sinY;
            const z1 = cell.x * sinY + cell.z * cosY;
            const y2 = cell.y * cosX - z1 * sinX;
            const z2 = cell.y * sinX + z1 * cosX;

            const perspective = 2.7 / (2.7 - z2 * 0.52);
            return {
              sx: cx + x1 * radius * perspective,
              sy: cy + y2 * radius * perspective,
              x: x1,
              y: y2,
              z: z2,
              perspective,
              light: Math.max(0, x1 * lx + y2 * ly + z2 * lz),
              isHub: cell.isHub,
            };
          })
          .sort((a, b) => a.z - b.z);

        for (const p of projected) {
          if (p.isHub) {
            if (p.z > 0.05) {
              const alpha = smoothstep(0.05, 0.35, p.z);
              const pulse = 1 + Math.sin(pulsePhase) * 0.25;

              ctx.beginPath();
              ctx.arc(p.sx, p.sy, 11 * pulse * p.perspective, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(6, 91, 248, ${(0.38 * alpha).toFixed(3)})`;
              ctx.lineWidth = 1.5;
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(p.sx, p.sy, 5 * p.perspective, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(17, 17, 17, ${alpha.toFixed(3)})`;
              ctx.fill();

              ctx.beginPath();
              ctx.arc(p.sx, p.sy, 2.1 * p.perspective, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
              ctx.fill();

              ctx.font = "600 11px Manrope, system-ui, sans-serif";
              ctx.lineJoin = "round";
              ctx.strokeStyle = `rgba(255, 255, 255, ${(0.96 * alpha).toFixed(3)})`;
              ctx.lineWidth = 4.5;
              ctx.strokeText(hubLabel, p.sx + 11, p.sy + 4);
              ctx.fillStyle = `rgba(17, 17, 17, ${alpha.toFixed(3)})`;
              ctx.fillText(hubLabel, p.sx + 11, p.sy + 4);
            }
            continue;
          }

          if (p.z <= -0.02) continue;

          const halftone = smoothstep(0.04, 0.96, p.light);
          if (halftone < 0.03) continue;

          const baseRadius =
            (radius / maxLon) * (0.3 + halftone * 1.82) * p.perspective;
          const foreshorten = Math.max(0.28, Math.sqrt(Math.max(0.06, p.z)));
          const rimAngle = Math.atan2(p.y, p.x);

          const r = Math.round(46 - halftone * 46);
          const g = Math.round(145 - halftone * 80);
          const b = Math.round(255 - halftone * 42);
          const alpha = 0.28 + halftone * 0.72;

          ctx.save();
          ctx.translate(p.sx, p.sy);
          ctx.rotate(rimAngle);
          ctx.beginPath();
          ctx.ellipse(0, 0, baseRadius * foreshorten, baseRadius, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          ctx.fill();
          ctx.restore();
        }
      }

      if (!reduceMotion && isActive) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId && !reduceMotion && isActive) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const stopLifecycle = observeCanvasLifecycle(canvas, canvas, {
      onResize: (viewport) => {
        width = viewport.width;
        height = viewport.height;
        dpr = viewport.dpr;
        if (reduceMotion || !isActive) drawFrame();
      },
      onVisibilityChange: (active) => {
        isActive = active;
        if (active) wake();
      },
    });

    const onPointerDown = (event: PointerEvent) => {
      if (!interactive || event.button !== 0) return;
      isDragging = true;
      velY = 0;
      lastX = event.clientX;
      lastY = event.clientY;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic events
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      if (isDragging) {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        const deltaY = dx * 0.008;
        rotY += deltaY;
        velY = deltaY;
        targetRotX = Math.max(-0.55, Math.min(0.55, targetRotX + dy * 0.0055));
        lastX = event.clientX;
        lastY = event.clientY;
      } else if (event.pointerType !== "touch" && rect.width > 0 && rect.height > 0) {
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        hoverTiltY = nx * 0.24;
        hoverTiltX = ny * 0.16;
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!interactive) return;
      isDragging = false;
      try {
        if (canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore synthetic events
      }
    };

    const onPointerLeave = () => {
      if (!interactive || isDragging) return;
      hoverTiltX = 0;
      hoverTiltY = 0;
    };

    if (interactive) {
      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerup", onPointerUp);
      canvas.addEventListener("pointercancel", onPointerUp);
      canvas.addEventListener("pointerleave", onPointerLeave);
    }

    drawFrame();

    return () => {
      stopLifecycle();
      if (rafId) cancelAnimationFrame(rafId);
      if (interactive) {
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerUp);
        canvas.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }, [hubLabel, isMark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden={isMark || undefined}
      aria-label={isMark ? undefined : "INTELLEX interactive 3D halftone brand globe"}
      className={cn(
        "block h-full w-full",
        isMark
          ? "pointer-events-none"
          : "cursor-grab touch-none active:cursor-grabbing",
        className,
      )}
    />
  );
}
