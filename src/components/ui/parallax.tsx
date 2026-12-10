"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/canvas";
import { cn } from "@/lib/utils";

interface ParallaxEntry {
  anchor: HTMLElement;
  target: HTMLElement;
  speedY: number;
  speedX: number;
  scaleRange?: readonly [number, number];
  rotateXRange?: readonly [number, number];
  rotateYRange?: readonly [number, number];
  opacityRange?: readonly [number, number];
  perspective: number;
  lerpFactor: number;
  currentProgress: number;
  targetProgress: number;
  inView: boolean;
  initialized: boolean;
}

const entries = new Set<ParallaxEntry>();
let listenersAttached = false;
let rafId = 0;

function computeViewportProgress(rect: DOMRect, viewportHeight: number): number {
  const totalSpan = viewportHeight + rect.height;
  if (totalSpan <= 0) return 0;
  // Map element traversal through viewport cleanly to [-1, 1] (0 at center)
  const raw = (viewportHeight - rect.top) / totalSpan;
  const clamped = Math.max(0, Math.min(1, raw));
  return clamped * 2 - 1;
}

function interpolate(range: readonly [number, number], normZeroToOne: number): number {
  return range[0] + (range[1] - range[0]) * normZeroToOne;
}

function applyEntryTransform(entry: ParallaxEntry) {
  const p = entry.currentProgress; // [-1, 1]
  const norm = (p + 1) * 0.5; // [0, 1]

  const tx = entry.speedX * p;
  const ty = entry.speedY * p;

  const transforms: string[] = [];
  if (entry.perspective > 0 && (entry.rotateXRange || entry.rotateYRange)) {
    transforms.push(`perspective(${entry.perspective}px)`);
  }

  transforms.push(`translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`);

  if (entry.rotateXRange) {
    const rx = interpolate(entry.rotateXRange, norm);
    transforms.push(`rotateX(${rx.toFixed(2)}deg)`);
  }
  if (entry.rotateYRange) {
    const ry = interpolate(entry.rotateYRange, norm);
    transforms.push(`rotateY(${ry.toFixed(2)}deg)`);
  }
  if (entry.scaleRange) {
    const sc = interpolate(entry.scaleRange, norm);
    transforms.push(`scale(${sc.toFixed(4)})`);
  }

  entry.target.style.transform = transforms.join(" ");

  if (entry.opacityRange) {
    entry.target.style.opacity = interpolate(entry.opacityRange, norm).toFixed(3);
  }
}

function stepParallaxLoop() {
  rafId = 0;
  if (entries.size === 0) return;

  const vh = window.innerHeight || 1;
  let needsNextFrame = false;

  // Phase 1: Batch DOM reads before any writes to avoid layout thrashing
  const readBatch: Array<{ entry: ParallaxEntry; targetP: number }> = [];
  for (const entry of entries) {
    if (!entry.inView && entry.initialized) continue;
    const rect = entry.anchor.getBoundingClientRect();
    readBatch.push({
      entry,
      targetP: computeViewportProgress(rect, vh),
    });
  }

  // Phase 2: Interpolate & apply GPU transforms
  for (const { entry, targetP } of readBatch) {
    entry.targetProgress = targetP;
    if (!entry.initialized) {
      entry.currentProgress = targetP;
      entry.initialized = true;
    } else {
      const diff = entry.targetProgress - entry.currentProgress;
      if (Math.abs(diff) > 0.0005) {
        entry.currentProgress += diff * entry.lerpFactor;
        needsNextFrame = true;
      } else {
        entry.currentProgress = entry.targetProgress;
      }
    }
    applyEntryTransform(entry);
  }

  if (needsNextFrame) {
    rafId = window.requestAnimationFrame(stepParallaxLoop);
  }
}

function scheduleParallaxFrame() {
  if (!rafId && entries.size > 0) {
    rafId = window.requestAnimationFrame(stepParallaxLoop);
  }
}

function attachGlobalListeners() {
  if (listenersAttached || typeof window === "undefined") return;
  listenersAttached = true;
  window.addEventListener("scroll", scheduleParallaxFrame, { passive: true });
  window.addEventListener("resize", scheduleParallaxFrame, { passive: true });
}

function detachGlobalListenersIfIdle() {
  if (!listenersAttached || entries.size > 0 || typeof window === "undefined") return;
  window.removeEventListener("scroll", scheduleParallaxFrame);
  window.removeEventListener("resize", scheduleParallaxFrame);
  if (rafId) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
  listenersAttached = false;
}

export interface ParallaxLayerProps {
  children: ReactNode;
  speedY?: number;
  speedX?: number;
  scaleRange?: readonly [number, number];
  rotateXRange?: readonly [number, number];
  rotateYRange?: readonly [number, number];
  opacityRange?: readonly [number, number];
  perspective?: number;
  lerpFactor?: number;
  className?: string;
}

/**
 * Scroll-driven GPU depth & 3D perspective container.
 * Uses a shared singleton read-then-write RAF scheduler with zero React re-renders
 * during scroll and disables transforms cleanly under `prefers-reduced-motion`.
 */
export function ParallaxLayer({
  children,
  speedY = 0,
  speedX = 0,
  scaleRange,
  rotateXRange,
  rotateYRange,
  opacityRange,
  perspective = 1200,
  lerpFactor = 0.14,
  className,
}: ParallaxLayerProps) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);

  const scaleFrom = scaleRange?.[0];
  const scaleTo = scaleRange?.[1];
  const rotateXFrom = rotateXRange?.[0];
  const rotateXTo = rotateXRange?.[1];
  const rotateYFrom = rotateYRange?.[0];
  const rotateYTo = rotateYRange?.[1];
  const opacityFrom = opacityRange?.[0];
  const opacityTo = opacityRange?.[1];

  useEffect(() => {
    const anchor = anchorRef.current;
    const target = targetRef.current;
    if (!anchor || !target || prefersReducedMotion()) return;

    const entry: ParallaxEntry = {
      anchor,
      target,
      speedY,
      speedX,
      scaleRange:
        scaleFrom !== undefined && scaleTo !== undefined
          ? [scaleFrom, scaleTo]
          : undefined,
      rotateXRange:
        rotateXFrom !== undefined && rotateXTo !== undefined
          ? [rotateXFrom, rotateXTo]
          : undefined,
      rotateYRange:
        rotateYFrom !== undefined && rotateYTo !== undefined
          ? [rotateYFrom, rotateYTo]
          : undefined,
      opacityRange:
        opacityFrom !== undefined && opacityTo !== undefined
          ? [opacityFrom, opacityTo]
          : undefined,
      perspective,
      lerpFactor,
      currentProgress: 0,
      targetProgress: 0,
      inView: true,
      initialized: false,
    };

    entries.add(entry);
    attachGlobalListeners();

    const observer = new IntersectionObserver(
      (records) => {
        const visible = records.some((r) => r.isIntersecting);
        entry.inView = visible;
        if (visible) scheduleParallaxFrame();
      },
      { rootMargin: "160px 0px 160px 0px" },
    );
    observer.observe(anchor);

    scheduleParallaxFrame();

    return () => {
      observer.disconnect();
      entries.delete(entry);
      target.style.transform = "";
      target.style.opacity = "";
      detachGlobalListenersIfIdle();
    };
  }, [
    speedY,
    speedX,
    scaleFrom,
    scaleTo,
    rotateXFrom,
    rotateXTo,
    rotateYFrom,
    rotateYTo,
    opacityFrom,
    opacityTo,
    perspective,
    lerpFactor,
  ]);

  return (
    <div ref={anchorRef} className={cn("relative", className)}>
      <div ref={targetRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
