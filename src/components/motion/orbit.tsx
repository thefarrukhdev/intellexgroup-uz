"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  createOrbitEngine,
  ellipsePath,
  estimateAspect,
  type OrbitConfig,
  type OrbitEngine,
} from "@/components/motion/orbit-engine";
import { cn } from "@/lib/cn";

interface OrbitProps {
  /** Decorative items sized to fill their slot (the slot is `itemWidth` × `itemHeight`). */
  items: readonly ReactNode[];
  radiusX?: number;
  radiusY?: number;
  rotation?: number;
  itemWidth?: number;
  itemHeight?: number;
  depth?: number;
  /** Seconds for one lap. */
  duration?: number;
  className?: string;
}

const BASE_WIDTH = 1000;
const PATH_COLOR = "rgba(91, 87, 80, 0.3)";

/**
 * Items travelling along an ellipse, smaller and fainter towards the back
 * (React Bits OrbitImages, see orbit-engine.ts). Purely decorative: it is hidden
 * from assistive tech, so the same content must exist elsewhere in the page.
 */
export function Orbit({
  items,
  radiusX = 460,
  radiusY = 160,
  rotation = -6,
  itemWidth = 176,
  itemHeight = 64,
  depth = 0.6,
  duration = 60,
  className,
}: OrbitProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<OrbitEngine | null>(null);
  const configRef = useRef<OrbitConfig | null>(null);
  const [measured, setMeasured] = useState<number | null>(null);
  const pathId = useId();

  const config: OrbitConfig = {
    baseWidth: BASE_WIDTH,
    radiusX,
    radiusY,
    rotation,
    itemWidth,
    itemHeight,
    depth,
    duration,
    hoverSpeed: 0.25,
  };

  // Layout effects run in order: the engine needs this ref filled when it is created, and
  // reads later changes through it, so it never has to be rebuilt for them.
  useLayoutEffect(() => {
    configRef.current = config;
  });

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !configRef.current) return undefined;
    const engine = createOrbitEngine(root, configRef as { current: OrbitConfig }, setMeasured);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Geometry or roster changed: rebuild the path samples and re-place the items.
  useLayoutEffect(() => {
    engineRef.current?.refresh();
  }, [items.length, radiusX, radiusY, rotation, itemWidth, itemHeight, depth, measured]);

  const center = BASE_WIDTH / 2;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-intro=""
      style={{ aspectRatio: String(measured ?? estimateAspect(config)) }}
      className={cn(
        "group/orbit relative isolate mx-auto w-full max-w-[1100px] cursor-grab touch-pan-y select-none",
        "[-webkit-tap-highlight-color:transparent] data-[dragging]:cursor-grabbing",
        className,
      )}
    >
      <svg
        data-orbit-svg=""
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          id={pathId}
          data-orbit-path=""
          d={ellipsePath(center, radiusX, radiusY)}
          fill="none"
          stroke={PATH_COLOR}
          strokeLinecap="round"
          transform={`rotate(${rotation} ${center} ${center})`}
        />
      </svg>
      {items.map((item, index) => (
        <div
          key={index}
          data-orbit-item={index}
          className="absolute top-0 left-0 will-change-[transform,opacity] group-data-[intro]/orbit:opacity-0"
        >
          {item}
        </div>
      ))}
    </div>
  );
}
