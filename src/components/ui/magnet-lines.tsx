"use client";

import { useEffect, useRef } from "react";
import { observeCanvasLifecycle, prefersReducedMotion } from "@/lib/canvas";
import { cn } from "@/lib/utils";

export interface MagnetLinesProps {
  gap?: number;
  lineLength?: number;
  lineWidth?: number;
  proximity?: number;
  baseColor?: string;
  activeColor?: string;
  className?: string;
}

interface LineCell {
  cx: number;
  cy: number;
  angle: number;
  targetAngle: number;
  energy: number;
}

const DEFAULT_ANGLE = -Math.PI / 4;

const shortestDelta = (from: number, to: number) => {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
};

const parseHex = (hex: string): [number, number, number] => {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

export function MagnetLines({
  gap = 38,
  lineLength = 10,
  lineWidth = 1.25,
  proximity = 180,
  baseColor = "#e4e4e7",
  activeColor = "#065bf8",
  className,
}: MagnetLinesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = prefersReducedMotion();
    const [br, bg, bb] = parseHex(baseColor);
    const [ar, ag, ab] = parseHex(activeColor);

    let cells: LineCell[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isActive = true;
    const pointer = { x: -9999, y: -9999, active: false };

    const drawStatic = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      const half = lineLength / 2;
      const dx = Math.cos(DEFAULT_ANGLE) * half;
      const dy = Math.sin(DEFAULT_ANGLE) * half;

      ctx.beginPath();
      for (const cell of cells) {
        ctx.moveTo(cell.cx - dx, cell.cy - dy);
        ctx.lineTo(cell.cx + dx, cell.cy + dy);
      }
      ctx.stroke();
    };

    const step = () => {
      if (width <= 0 || height <= 0) {
        rafId = 0;
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      const proxSq = proximity * proximity;
      let moving = pointer.active;

      for (const cell of cells) {
        let targetE = 0;
        let nextAngle = DEFAULT_ANGLE;

        if (pointer.active) {
          const dx = pointer.x - cell.cx;
          const dy = pointer.y - cell.cy;
          const dSq = dx * dx + dy * dy;
          if (dSq < proxSq) {
            const dist = Math.sqrt(dSq);
            const falloff = 1 - dist / proximity;
            targetE = falloff * falloff;
            nextAngle = Math.atan2(dy, dx);
          }
        }

        cell.targetAngle = nextAngle;
        const delta = shortestDelta(cell.angle, cell.targetAngle);
        cell.angle += delta * 0.14;
        cell.energy += (targetE - cell.energy) * 0.14;

        if (Math.abs(delta) > 0.004 || cell.energy > 0.005) {
          moving = true;
        }

        const r = Math.round(br + (ar - br) * cell.energy);
        const g = Math.round(bg + (ag - bg) * cell.energy);
        const b = Math.round(bb + (ab - bb) * cell.energy);
        const half = (lineLength * (1 + cell.energy * 0.45)) / 2;
        const hx = Math.cos(cell.angle) * half;
        const hy = Math.sin(cell.angle) * half;

        ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.lineWidth = lineWidth + cell.energy * 0.55;
        ctx.beginPath();
        ctx.moveTo(cell.cx - hx, cell.cy - hy);
        ctx.lineTo(cell.cx + hx, cell.cy + hy);
        ctx.stroke();
      }

      if (moving && isActive) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!reduceMotion && isActive && !rafId) {
        rafId = requestAnimationFrame(step);
      }
    };

    const stopLifecycle = observeCanvasLifecycle(container, canvas, {
      onResize: (viewport) => {
        width = viewport.width;
        height = viewport.height;
        dpr = viewport.dpr;

        cells = [];
        const cols = Math.ceil(width / gap) + 1;
        const rows = Math.ceil(height / gap) + 1;
        const startX = (width - (cols - 1) * gap) / 2;
        const startY = (height - (rows - 1) * gap) / 2;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            cells.push({
              cx: startX + c * gap,
              cy: startY + r * gap,
              angle: DEFAULT_ANGLE,
              targetAngle: DEFAULT_ANGLE,
              energy: 0,
            });
          }
        }

        drawStatic();
      },
      onVisibilityChange: (active) => {
        isActive = active;
        if (active && pointer.active) wake();
      },
    });

    const handleMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x >= 0 && y >= 0 && x <= rect.width && y <= rect.height) {
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
        wake();
      } else if (pointer.active) {
        pointer.active = false;
        wake();
      }
    };

    const handleLeave = () => {
      pointer.active = false;
      wake();
    };

    if (!reduceMotion) {
      window.addEventListener("pointermove", handleMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", handleLeave);
    }

    return () => {
      stopLifecycle();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, [activeColor, baseColor, gap, lineLength, lineWidth, proximity]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
