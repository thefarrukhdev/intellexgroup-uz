"use client";

import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { prefersReducedMotion } from "@/lib/canvas";
import { cn } from "@/lib/utils";

type HoverMode = "lap" | "brighten" | "reveal" | "none";

export interface StarBorderOwnProps<E extends ElementType = "button"> {
  as?: E;
  theme?: "light" | "dark";
  color?: string;
  trailColor?: string;
  duration?: number;
  thickness?: number;
  radius?: number;
  trailLength?: number;
  stars?: number;
  glow?: number;
  sparkle?: boolean;
  hover?: HoverMode;
  clickPulse?: boolean;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export type StarBorderProps<E extends ElementType = "button"> =
  StarBorderOwnProps<E> &
    Omit<ComponentPropsWithoutRef<E>, keyof StarBorderOwnProps<E>>;

interface Segment {
  length: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  angle: number | null;
}

interface RoundedShape {
  r: number;
  segments: Segment[];
  total: number;
}

const THEMES = {
  light: {
    surface: "#ffffff",
    text: "#111111",
    track: "#eaeaea",
    light: "#065bf8",
  },
  dark: {
    surface: "rgba(255, 255, 255, 0.05)",
    text: "#ffffff",
    track: "rgba(255, 255, 255, 0.16)",
    light: "#60a5fa",
  },
} as const;

const BLEED = 48;
const LAP = 0.9;
const TAU = Math.PI * 2;
const WHITE: readonly [number, number, number] = [255, 255, 255];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
const wrap = (value: number, total: number) => ((value % total) + total) % total;
const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2;
const mix = (
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number,
): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const rgba = (rgb: readonly [number, number, number], alpha: number) =>
  `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${clamp(alpha, 0, 1).toFixed(3)})`;

let colorCtx: CanvasRenderingContext2D | null = null;
function toRgb(color: string): [number, number, number] {
  if (typeof document === "undefined") return [6, 91, 248];
  colorCtx = colorCtx ?? document.createElement("canvas").getContext("2d");
  if (!colorCtx) return [6, 91, 248];
  colorCtx.fillStyle = "#000000";
  colorCtx.fillStyle = color;
  const val = String(colorCtx.fillStyle);
  if (val.startsWith("#")) {
    const hex = parseInt(val.slice(1, 7), 16);
    return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
  }
  const nums = val.match(/[\d.]+/g)?.map(Number);
  if (nums && nums.length >= 3) {
    return [nums[0] ?? 6, nums[1] ?? 91, nums[2] ?? 248];
  }
  return [6, 91, 248];
}

function buildOutline(width: number, height: number, radius: number): RoundedShape {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const arc = (Math.PI * r) / 2;
  const across = Math.max(0, width - 2 * r);
  const down = Math.max(0, height - 2 * r);
  const segments: Segment[] = [
    { length: across, x: r, y: 0, dx: 1, dy: 0, angle: null },
    { length: arc, x: width - r, y: r, dx: 0, dy: 0, angle: -Math.PI / 2 },
    { length: down, x: width, y: r, dx: 0, dy: 1, angle: null },
    { length: arc, x: width - r, y: height - r, dx: 0, dy: 0, angle: 0 },
    { length: across, x: width - r, y: height, dx: -1, dy: 0, angle: null },
    { length: arc, x: r, y: height - r, dx: 0, dy: 0, angle: Math.PI / 2 },
    { length: down, x: 0, y: height - r, dx: 0, dy: -1, angle: null },
    { length: arc, x: r, y: r, dx: 0, dy: 0, angle: Math.PI },
  ];
  return {
    r,
    segments,
    total: Math.max(
      1,
      segments.reduce((sum, segment) => sum + segment.length, 0),
    ),
  };
}

function pointAt(
  shape: RoundedShape,
  distance: number,
  out: { x: number; y: number },
) {
  let s = wrap(distance, shape.total);
  for (const segment of shape.segments) {
    if (segment.length > 0 && s <= segment.length) {
      if (segment.angle === null) {
        out.x = segment.x + segment.dx * s;
        out.y = segment.y + segment.dy * s;
      } else {
        const angle = segment.angle + s / shape.r;
        out.x = segment.x + Math.cos(angle) * shape.r;
        out.y = segment.y + Math.sin(angle) * shape.r;
      }
      return;
    }
    s -= segment.length;
  }
}

function projectPoint(shape: RoundedShape, px: number, py: number): number {
  let best = Infinity;
  let found = 0;
  let offset = 0;
  for (const segment of shape.segments) {
    if (segment.length > 0) {
      let s = 0;
      let x = 0;
      let y = 0;
      if (segment.angle === null) {
        s = clamp(
          (px - segment.x) * segment.dx + (py - segment.y) * segment.dy,
          0,
          segment.length,
        );
        x = segment.x + segment.dx * s;
        y = segment.y + segment.dy * s;
      } else {
        let angle = wrap(
          Math.atan2(py - segment.y, px - segment.x) - segment.angle,
          TAU,
        );
        if (angle > Math.PI / 2) {
          angle = angle > Math.PI * 1.25 ? 0 : Math.PI / 2;
        }
        s = angle * shape.r;
        x = segment.x + Math.cos(segment.angle + angle) * shape.r;
        y = segment.y + Math.sin(segment.angle + angle) * shape.r;
      }
      const distSq = (px - x) ** 2 + (py - y) ** 2;
      if (distSq < best) {
        best = distSq;
        found = offset + s;
      }
      offset += segment.length;
    }
  }
  return found;
}

export function StarBorder<E extends ElementType = "button">({
  as,
  theme = "light",
  color,
  trailColor,
  duration = 3.2,
  thickness = 1.25,
  radius = 8,
  trailLength = 0.28,
  stars = 1,
  glow = 0.35,
  sparkle = false,
  hover = "reveal",
  clickPulse = true,
  children,
  className,
  style,
  ...rest
}: StarBorderProps<E>) {
  const Component = (as ?? "button") as ElementType;
  const palette = THEMES[theme];
  const resolvedColor = color ?? palette.light;
  const resolvedTrail = trailColor ?? resolvedColor;
  const isLight = theme === "light";

  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const settingsRef = useRef({
    isLight,
    color: resolvedColor,
    trailColor: resolvedTrail,
    duration: Math.max(0.4, duration),
    thickness: Math.max(0.5, thickness),
    radius: Math.max(0, radius),
    trailLength: clamp(trailLength, 0, 1),
    stars: clamp(Math.round(stars), 1, 6),
    glow: clamp(glow, 0, 1),
    sparkle,
    hover,
    clickPulse,
  });

  useEffect(() => {
    settingsRef.current = {
      isLight,
      color: resolvedColor,
      trailColor: resolvedTrail,
      duration: Math.max(0.4, duration),
      thickness: Math.max(0.5, thickness),
      radius: Math.max(0, radius),
      trailLength: clamp(trailLength, 0, 1),
      stars: clamp(Math.round(stars), 1, 6),
      glow: clamp(glow, 0, 1),
      sparkle,
      hover,
      clickPulse,
    };
  }, [
    clickPulse,
    duration,
    glow,
    hover,
    isLight,
    radius,
    resolvedColor,
    resolvedTrail,
    sparkle,
    stars,
    thickness,
    trailLength,
  ]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;

    const reduce = prefersReducedMotion();
    const point = { x: 0, y: 0 };
    const state = {
      width: 0,
      height: 0,
      dpr: 1,
      phase: 0,
      velocity: 0,
      motion: 0,
      lap: -1,
      time: 0,
      reveal: 0,
      boost: 0,
      flash: 0,
      hovered: false,
      focused: false,
      visible: true,
    };
    const pulses: { origin: number; age: number }[] = [];
    const colors: {
      key: string;
      head: [number, number, number];
      tail: [number, number, number];
    } = {
      key: "",
      head: [6, 91, 248],
      tail: [6, 91, 248],
    };

    let raf = 0;
    let last = performance.now();
    let alive = true;
    let resizePending = false;

    const applyMeasure = () => {
      state.width = root.offsetWidth;
      state.height = root.offsetHeight;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(
        1,
        Math.round((state.width + BLEED * 2) * state.dpr),
      );
      canvas.height = Math.max(
        1,
        Math.round((state.height + BLEED * 2) * state.dpr),
      );
    };

    const shapeFor = () => {
      const s = settingsRef.current;
      return buildOutline(
        Math.max(1, state.width - s.thickness),
        Math.max(1, state.height - s.thickness),
        s.radius - s.thickness / 2,
      );
    };

    const drawTrail = (
      shape: RoundedShape,
      head: number,
      length: number,
      intensity: number,
      tip = true,
    ) => {
      const s = settingsRef.current;
      if (length < 0.5 || intensity <= 0) return;
      const steps = clamp(Math.ceil(length / 2), 2, 80);
      pointAt(shape, head, point);
      let px = point.x;
      let py = point.y;

      for (let i = 1; i <= steps; i++) {
        pointAt(shape, head - length * (i / steps), point);
        const u = 1 - (i - 0.5) / steps;
        const fade = u * u * intensity;
        let tone = mix(colors.tail, colors.head, u);
        if (!s.isLight) tone = mix(tone, WHITE, Math.pow(u, 6) * 0.55);

        ctx.lineCap = tip && i === 1 ? "round" : "butt";
        ctx.lineWidth = 2 + 5 * s.glow;
        ctx.strokeStyle = rgba(tone, fade * (s.isLight ? 0.12 : 0.22) * s.glow);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();

        ctx.lineWidth = s.thickness;
        ctx.strokeStyle = rgba(tone, fade);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();

        px = point.x;
        py = point.y;
      }
    };

    const drawFrame = (now: number) => {
      raf = 0;
      if (!alive) return;
      if (resizePending) {
        resizePending = false;
        applyMeasure();
      }

      const s = settingsRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      state.time += dt;

      const key = `${s.color}|${s.trailColor}`;
      if (key !== colors.key) {
        colors.key = key;
        colors.head = toRgb(s.color);
        colors.tail = toRgb(s.trailColor);
      }

      const shape = shapeFor();
      const total = shape.total;
      const spacing = total / s.stars;
      const engaged = state.hovered || state.focused;
      const cruise = reduce ? 0 : total / s.duration;

      const revealTarget = s.hover === "reveal" && !engaged ? 0 : 1;
      state.reveal +=
        (revealTarget - state.reveal) *
        (1 - Math.exp(-dt / (revealTarget > state.reveal ? 0.14 : 0.35)));
      const boostTarget = s.hover === "brighten" && engaged ? 1 : 0;
      state.boost +=
        (boostTarget - state.boost) *
        (1 - Math.exp(-dt / (boostTarget > state.boost ? 0.18 : 0.45)));
      state.flash *= Math.exp(-dt / 0.22);
      state.velocity += (cruise - state.velocity) * (1 - Math.exp(-dt / 0.4));

      let extra = 0;
      if (state.lap >= 0) {
        const before = ease(Math.min(1, state.lap / LAP));
        state.lap += dt;
        extra = (ease(Math.min(1, state.lap / LAP)) - before) * total;
        if (state.lap >= LAP) state.lap = -1;
      }

      state.motion = state.velocity + extra / dt;
      state.phase = wrap(state.phase + state.velocity * dt + extra, total);

      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        if (!p) continue;
        p.age += dt;
        if (p.age >= 0.6) pulses.splice(i, 1);
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (state.width >= 2 && state.height >= 2) {
        const offset = (BLEED + s.thickness / 2) * state.dpr;
        ctx.setTransform(state.dpr, 0, 0, state.dpr, offset, offset);
        ctx.globalCompositeOperation = s.isLight ? "source-over" : "lighter";

        const length = Math.min(
          Math.abs(state.motion) * s.trailLength * s.duration,
          spacing * 0.9,
          total * 0.6,
        );
        const intensity = state.reveal * (1 + 0.35 * state.boost + 0.5 * state.flash);

        const ring =
          state.flash * (s.isLight ? 0.16 : 0.28) +
          state.boost * state.reveal * (s.isLight ? 0.08 : 0.12);
        if (ring > 0.005) {
          ctx.lineWidth = s.thickness + 1.5 * s.glow;
          ctx.strokeStyle = rgba(colors.head, ring);
          ctx.beginPath();
          ctx.roundRect(
            0,
            0,
            Math.max(1, state.width - s.thickness),
            Math.max(1, state.height - s.thickness),
            Math.max(0, shape.r),
          );
          ctx.stroke();
        }

        for (let i = 0; i < s.stars; i++) {
          drawTrail(shape, state.phase + i * spacing, length, Math.min(1, intensity));
        }

        for (const pulse of pulses) {
          const fade = Math.pow(1 - pulse.age / 0.6, 2);
          const travel =
            (total / 2) * (1 - Math.pow(1 - Math.min(1, pulse.age / 0.48), 2));
          const tail = Math.min(travel, total * 0.16);
          drawTrail(shape, pulse.origin + travel, tail, fade);
          drawTrail(shape, pulse.origin - travel, -tail, fade);
        }
      }

      const settling =
        Math.abs(revealTarget - state.reveal) > 0.002 ||
        Math.abs(boostTarget - state.boost) > 0.002 ||
        state.flash > 0.01 ||
        pulses.length > 0;
      const moving = Math.abs(state.motion) > 0.05 || cruise !== 0 || state.lap >= 0;
      const showing = state.reveal > 0.002 || revealTarget > 0;

      if (state.visible && (settling || (moving && showing) || state.hovered)) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const wake = () => {
      if (raf || !alive || !state.visible) return;
      last = performance.now();
      raf = requestAnimationFrame(drawFrame);
    };

    const localCoords = (event: PointerEvent): [number, number] => {
      const rect = root.getBoundingClientRect();
      const sx = rect.width ? state.width / rect.width : 1;
      const sy = rect.height ? state.height / rect.height : 1;
      return [(event.clientX - rect.left) * sx, (event.clientY - rect.top) * sy];
    };

    const onEnter = (event: PointerEvent) => {
      const s = settingsRef.current;
      const [px, py] = localCoords(event);
      state.hovered = true;
      if (s.hover === "reveal" && state.reveal < 0.15) {
        state.phase = projectPoint(
          shapeFor(),
          px - s.thickness / 2,
          py - s.thickness / 2,
        );
        state.velocity = 0;
      }
      if (s.hover === "lap" && state.lap < 0 && !reduce) state.lap = 0;
      wake();
    };

    const onLeave = () => {
      state.hovered = false;
      wake();
    };

    const triggerPulse = (origin: number) => {
      if (!settingsRef.current.clickPulse) return;
      pulses.push({ origin, age: 0 });
      if (pulses.length > 4) pulses.shift();
      state.flash = 1;
      wake();
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      const s = settingsRef.current;
      const [px, py] = localCoords(event);
      triggerPulse(projectPoint(shapeFor(), px - s.thickness / 2, py - s.thickness / 2));
    };

    const onFocus = () => {
      state.focused = root.matches(":focus-visible");
      if (state.focused && settingsRef.current.hover === "lap" && !reduce) {
        state.lap = 0;
      }
      wake();
    };

    const onBlur = () => {
      state.focused = false;
      wake();
    };

    const resizeObserver = new ResizeObserver(() => {
      resizePending = true;
      wake();
    });
    resizeObserver.observe(root);

    const visibilityObserver = new IntersectionObserver((entries) => {
      state.visible = entries.some((entry) => entry.isIntersecting);
      if (state.visible) wake();
    });
    visibilityObserver.observe(root);

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("focus", onFocus);
    root.addEventListener("blur", onBlur);

    resizePending = true;
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("focus", onFocus);
      root.removeEventListener("blur", onBlur);
    };
  }, []);

  const cssVars = {
    "--sb-radius": `${radius}px`,
    "--sb-thickness": `${thickness}px`,
    "--sb-surface": palette.surface,
    "--sb-text": palette.text,
    "--sb-track": palette.track,
    ...style,
  } as CSSProperties;

  return (
    <Component
      ref={rootRef}
      className={cn("star-border", className)}
      style={cssVars}
      {...(Component === "button" ? { type: "button" } : undefined)}
      {...rest}
    >
      <canvas ref={canvasRef} className="star-border__light" aria-hidden="true" />
      {children}
    </Component>
  );
}
