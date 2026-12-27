"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Pointer tilt with a glare, adapted from React Bits TiltedCard (MIT + Commons
 * Clause, © David Haz). Trimmed to what the profile page uses: spring-damped
 * tilt, lift, parallax and glare on pointer or touch drag. The flip, tooltip,
 * gyroscope, idle float and intro were dropped (the gyroscope prompts iOS for
 * motion access, which a portrait should never do).
 *
 * The portrait is greyscale, like the cards in the team carousel, and fades to
 * colour while the pointer is over it (or a finger is down), driven by the same
 * spring as the lift so the two move together.
 */

const AMPLITUDE_DEG = 6;
const HOVER_SCALE = 1.03;
const GLARE = 0.22;
const PARALLAX_PX = 24;
const SMOOTHNESS = 0.6;
/** Greyscale filter of the carousel cards; `--reveal` (0 → 1) fades it out towards colour. */
const GREY_FILTER =
  "grayscale(calc(1 - var(--reveal, 0))) contrast(calc(1 + 0.06 * (1 - var(--reveal, 0)))) brightness(calc(1 - 0.06 * (1 - var(--reveal, 0))))";

/** Image is drawn this much larger than the frame so parallax never shows an edge. */
const BLEED_PX = 4;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type Spring = { value: number; velocity: number };

/** Advances a damped spring toward `target`; returns whether it is still moving. */
function step(spring: Spring, target: number, omega: number, zeta: number, dt: number): boolean {
  const substeps = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / substeps;
  for (let i = 0; i < substeps; i++) {
    spring.velocity +=
      (omega * omega * (target - spring.value) - 2 * zeta * omega * spring.velocity) * h;
    spring.value += spring.velocity * h;
  }
  const settled = Math.abs(target - spring.value) < 0.001 && Math.abs(spring.velocity) < 0.01;
  if (settled) {
    spring.value = target;
    spring.velocity = 0;
  }
  return !settled;
}

interface TiltedPhotoProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export function TiltedPhoto({ src, alt, sizes, priority = false, className }: TiltedPhotoProps) {
  const figureRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const figure = figureRef.current;
    const body = bodyRef.current;
    if (!figure || !body) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const amplitude = AMPLITUDE_DEG * (reduced ? 0.3 : 1);
    const omega = 20 * Math.pow(0.2, SMOOTHNESS);
    const zeta = 1 - 0.3 * SMOOTHNESS;

    const rx: Spring = { value: 0, velocity: 0 };
    const ry: Spring = { value: 0, velocity: 0 };
    const lift: Spring = { value: 0, velocity: 0 };
    const pointer = { nx: 0, ny: 0, active: false };
    let raf = 0;
    let last = 0;

    const frame = (now: number) => {
      raf = 0;
      const dt = clamp((now - last) / 1000 || 0, 0, 0.05);
      last = now;

      const inX = pointer.active ? pointer.nx : 0;
      const inY = pointer.active ? pointer.ny : 0;
      let busy = step(rx, -inY * amplitude, omega, zeta, dt);
      busy = step(ry, inX * amplitude, omega, zeta, dt) || busy;
      busy = step(lift, pointer.active ? 1 : 0, omega, Math.max(zeta, 0.85), dt) || busy;

      const scale = 1 + (HOVER_SCALE - 1) * lift.value;
      // The spring can overshoot a little; a negative grayscale() would void the whole filter.
      body.style.setProperty("--reveal", clamp(lift.value, 0, 1).toFixed(3));
      body.style.transform = `rotateX(${rx.value.toFixed(3)}deg) rotateY(${ry.value.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
      body.style.setProperty("--tilt-px", Math.sin((ry.value * Math.PI) / 180).toFixed(4));
      body.style.setProperty("--tilt-py", (-Math.sin((rx.value * Math.PI) / 180)).toFixed(4));
      body.style.setProperty("--glare-x", `${(50 + (ry.value / amplitude) * 46).toFixed(2)}%`);
      body.style.setProperty("--glare-y", `${(50 - (rx.value / amplitude) * 46).toFixed(2)}%`);
      const energy = Math.min(1, Math.hypot(rx.value, ry.value) / amplitude);
      body.style.setProperty("--glare", (GLARE * Math.max(lift.value, energy)).toFixed(3));

      if (busy) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const track = (event: PointerEvent) => {
      const rect = figure.getBoundingClientRect();
      pointer.nx = clamp((event.clientX - rect.left - rect.width / 2) / (rect.width / 2), -1, 1);
      pointer.ny = clamp((event.clientY - rect.top - rect.height / 2) / (rect.height / 2), -1, 1);
    };

    const onMove = (event: PointerEvent) => {
      pointer.active = true;
      track(event);
      wake();
    };
    const onRelease = () => {
      pointer.active = false;
      wake();
    };

    figure.addEventListener("pointerenter", onMove);
    figure.addEventListener("pointermove", onMove);
    figure.addEventListener("pointerdown", onMove);
    figure.addEventListener("pointerleave", onRelease);
    figure.addEventListener("pointerup", onRelease);
    figure.addEventListener("pointercancel", onRelease);

    return () => {
      cancelAnimationFrame(raf);
      figure.removeEventListener("pointerenter", onMove);
      figure.removeEventListener("pointermove", onMove);
      figure.removeEventListener("pointerdown", onMove);
      figure.removeEventListener("pointerleave", onRelease);
      figure.removeEventListener("pointerup", onRelease);
      figure.removeEventListener("pointercancel", onRelease);
    };
  }, []);

  return (
    <figure
      ref={figureRef}
      style={{ perspective: 900 }}
      className={cn("relative m-0 [touch-action:pan-y_pinch-zoom]", className)}
    >
      <div
        ref={bodyRef}
        className="absolute inset-0 overflow-hidden rounded-md bg-ink-2 will-change-transform"
      >
        <div
          className="absolute"
          style={
            {
              inset: -BLEED_PX,
              transform: `translate3d(calc(var(--tilt-px, 0) * ${-PARALLAX_PX}px), calc(var(--tilt-py, 0) * ${-PARALLAX_PX}px), 0)`,
            } as CSSProperties
          }
        >
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            draggable={false}
            className="object-cover"
            style={{ filter: GREY_FILTER }}
          />
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{
            background:
              "radial-gradient(farthest-corner circle at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255, 255, 255, calc(var(--glare, 0) * 0.9)) 0%, rgba(255, 255, 255, calc(var(--glare, 0) * 0.35)) 30%, rgba(255, 255, 255, 0) 60%)",
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]"
        />
      </div>
    </figure>
  );
}
