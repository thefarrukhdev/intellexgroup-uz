"use client";

import { useEffect, useRef, useState } from "react";
import createGlobe, { type Arc, type Globe, type Marker } from "cobe";
import { IntellexGlobe } from "@/components/brand/intellex-globe";
import { prefersReducedMotion } from "@/lib/canvas";
import { cn } from "@/lib/utils";

export const GLOBE_HUBS = [
  { id: "samarkand", label: "Samarkand", coords: [39.6542, 66.9597] as [number, number] },
  { id: "dubai", label: "Dubai", coords: [25.2048, 55.2708] as [number, number] },
  { id: "istanbul", label: "Istanbul", coords: [41.0082, 28.9784] as [number, number] },
  { id: "london", label: "London", coords: [51.5072, -0.1276] as [number, number] },
  { id: "singapore", label: "Singapore", coords: [1.3521, 103.8198] as [number, number] },
] as const;

export type GlobeHubId = (typeof GLOBE_HUBS)[number]["id"];

export interface WorldGlobeProps {
  focusHubId?: GlobeHubId | null;
  className?: string;
}

const SAMARKAND: [number, number] = [39.6542, 66.9597];

const HUB_MARKERS: readonly Marker[] = [
  { id: "samarkand", location: SAMARKAND, size: 0.085, color: [0.024, 0.357, 0.973] },
  { id: "istanbul", location: [41.0082, 28.9784], size: 0.048, color: [0.22, 0.51, 0.96] },
  { id: "dubai", location: [25.2048, 55.2708], size: 0.048, color: [0.22, 0.51, 0.96] },
  { id: "frankfurt", location: [50.1109, 8.6821], size: 0.045, color: [0.22, 0.51, 0.96] },
  { id: "london", location: [51.5072, -0.1276], size: 0.048, color: [0.22, 0.51, 0.96] },
  { id: "singapore", location: [1.3521, 103.8198], size: 0.048, color: [0.22, 0.51, 0.96] },
];

const GLOBAL_ARCS: Arc[] = [
  { from: SAMARKAND, to: [41.0082, 28.9784] },
  { from: SAMARKAND, to: [25.2048, 55.2708] },
  { from: SAMARKAND, to: [50.1109, 8.6821] },
  { from: SAMARKAND, to: [51.5072, -0.1276] },
  { from: SAMARKAND, to: [1.3521, 103.8198] },
];

function coordsToAngles(lat: number, lon: number): { phi: number; theta: number } {
  // Exact inverse of cobe's spherical projection K([lat, lon]) + $(phi) + theta tilt
  const phi = Math.PI * 1.5 - (lon * Math.PI) / 180;
  const theta = Math.max(-0.55, Math.min(0.85, (lat * Math.PI) / 180));
  return { phi, theta };
}

const { phi: INITIAL_PHI, theta: INITIAL_THETA } = coordsToAngles(
  SAMARKAND[0],
  SAMARKAND[1],
);

function shortestAngleDiff(from: number, to: number): number {
  const twoPi = Math.PI * 2;
  let diff = ((to - from) % twoPi + twoPi) % twoPi;
  if (diff > Math.PI) diff -= twoPi;
  return diff;
}

export function WorldGlobe({ focusHubId, className }: WorldGlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetFocusRef = useRef<{ phi: number; theta: number } | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    if (!focusHubId) return;
    const hub = GLOBE_HUBS.find((item) => item.id === focusHubId);
    if (!hub) return;
    targetFocusRef.current = coordsToAngles(hub.coords[0], hub.coords[1]);
    wakeRef.current?.();
  }, [focusHubId]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || webglUnavailable) return;

    const reduceMotion = prefersReducedMotion();
    let globe: Globe | null = null;
    let rafId = 0;
    let currentWidth = 0;
    let phi = INITIAL_PHI;
    let theta = INITIAL_THETA;
    let velocityPhi = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let isVisible = true;
    let tabActive = document.visibilityState !== "hidden";
    let scrollOffset = 0;

    const create = (size: number) => {
      if (size <= 0) return;
      if (globe) {
        globe.destroy();
        globe = null;
      }
      currentWidth = size;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      try {
        globe = createGlobe(canvas, {
          devicePixelRatio: dpr,
          width: size * dpr,
          height: size * dpr,
          phi,
          theta,
          dark: 0,
          diffuse: 1.35,
          mapSamples: 20000,
          mapBrightness: 6.5,
          mapBaseBrightness: 0.04,
          baseColor: [0.95, 0.96, 0.98],
          markerColor: [0.024, 0.357, 0.973],
          glowColor: [0.97, 0.98, 1],
          opacity: 0.96,
          markers: [...HUB_MARKERS],
          arcs: GLOBAL_ARCS,
          arcColor: [0.024, 0.357, 0.973],
          arcWidth: 0.48,
          arcHeight: 0.24,
          markerElevation: 0.018,
        });
        canvas.style.opacity = "1";
      } catch {
        setWebglUnavailable(true);
      }
    };

    const tick = () => {
      let animatingFocus = false;

      if (globe) {
        if (!isDragging) {
          const focus = targetFocusRef.current;
          if (focus) {
            const desiredPhi = focus.phi - scrollOffset;
            const dPhi = shortestAngleDiff(phi, desiredPhi);
            const dTheta = focus.theta - theta;
            if (Math.abs(dPhi) > 0.004 || Math.abs(dTheta) > 0.004) {
              phi += dPhi * 0.085;
              theta += dTheta * 0.085;
              animatingFocus = true;
            } else {
              phi = desiredPhi;
              theta = focus.theta;
              targetFocusRef.current = null;
            }
          } else if (Math.abs(velocityPhi) > 0.0001) {
            phi += velocityPhi;
            velocityPhi *= 0.94;
          } else if (!reduceMotion) {
            phi += 0.0022;
          }
        }
        globe.update({ phi: phi + scrollOffset, theta });
      }

      if (
        isVisible &&
        tabActive &&
        (animatingFocus || !reduceMotion || Math.abs(velocityPhi) > 0.0001 || isDragging)
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (
        !rafId &&
        isVisible &&
        tabActive &&
        (!reduceMotion ||
          Boolean(targetFocusRef.current) ||
          Math.abs(velocityPhi) > 0.0001 ||
          isDragging)
      ) {
        rafId = requestAnimationFrame(tick);
      }
    };

    wakeRef.current = wake;

    const initialSize = Math.round(container.getBoundingClientRect().width);
    if (initialSize > 0) {
      create(initialSize);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const nextWidth = Math.round(entries[0]?.contentRect.width ?? 0);
      if (nextWidth > 0 && Math.abs(nextWidth - currentWidth) > 12) {
        create(nextWidth);
      }
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver((entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
      if (isVisible) wake();
    });
    intersectionObserver.observe(container);

    const onScroll = () => {
      if (reduceMotion) return;
      scrollOffset = Math.min(window.scrollY, 700) * 0.0012;
      wake();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onVisibility = () => {
      tabActive = document.visibilityState !== "hidden";
      if (tabActive) wake();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setWebglUnavailable(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      isDragging = true;
      targetFocusRef.current = null;
      velocityPhi = 0;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.style.cursor = "grabbing";
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic events
      }
      wake();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!isDragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      const dPhi = dx * 0.007;
      phi += dPhi;
      velocityPhi = dPhi;
      theta = Math.max(-0.6, Math.min(0.85, theta + dy * 0.005));
      lastX = event.clientX;
      lastY = event.clientY;
      globe?.update({ phi: phi + scrollOffset, theta });
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      canvas.style.cursor = "grab";
      try {
        if (canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore synthetic events
      }
      wake();
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    wake();

    return () => {
      wakeRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      if (globe) {
        globe.destroy();
        globe = null;
      }
    };
  }, [webglUnavailable]);

  if (webglUnavailable) {
    return (
      <div className={cn("relative aspect-square w-full select-none", className)}>
        <IntellexGlobe variant="hero" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn("relative aspect-square w-full select-none", className)}
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D Earth globe highlighting Samarkand and global connectivity"
        style={{
          width: "100%",
          height: "100%",
          cursor: "grab",
          opacity: 0,
          transition: "opacity 0.6s ease",
          touchAction: "none",
        }}
      />
    </div>
  );
}
