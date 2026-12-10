"use client";

import { useEffect, useRef } from "react";
import { observeCanvasLifecycle, prefersReducedMotion } from "@/lib/canvas";
import { GIRIH_INNER_CLASSIC, GIRIH_OUTER, girihInnerAt } from "@/lib/girih";
import { GirihPattern } from "@/components/girih/girih-pattern";
import { GIRIH_FRAGMENT, GIRIH_VERTEX } from "@/components/girih/girih-shader";
import { cn } from "@/lib/utils";

const INK: readonly [number, number, number] = [0.039, 0.043, 0.055];
const LINE: readonly [number, number, number] = [0.93, 0.92, 0.89];
const LAPIS: readonly [number, number, number] = [0.24, 0.4, 0.98];

const MAX_DPR = 1.75;
const REVEAL_MS = 2200;
const IDLE_BEFORE_AUTOLAMP_MS = 2600;

interface GirihFieldProps {
  className?: string;
  /** Receives a short live description of the geometry, ~6×/second. */
  onReadout?: (text: string) => void;
}

type UniformName =
  | "uRes"
  | "uTime"
  | "uLamp"
  | "uLampOn"
  | "uInner"
  | "uCell"
  | "uLineW"
  | "uReveal"
  | "uOrigin"
  | "uFadeAxis"
  | "uExit"
  | "uInk"
  | "uLine"
  | "uLapis";

const UNIFORMS: readonly UniformName[] = [
  "uRes",
  "uTime",
  "uLamp",
  "uLampOn",
  "uInner",
  "uCell",
  "uLineW",
  "uReveal",
  "uOrigin",
  "uFadeAxis",
  "uExit",
  "uInk",
  "uLine",
  "uLapis",
];

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("createShader failed");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "unknown";
    gl.deleteShader(shader);
    throw new Error(`Shader compile failed: ${log}`);
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const vs = compile(gl, gl.VERTEX_SHADER, GIRIH_VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, GIRIH_FRAGMENT);
  const program = gl.createProgram();
  if (!program) throw new Error("createProgram failed");
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) ?? "unknown";
    gl.deleteProgram(program);
    throw new Error(`Program link failed: ${log}`);
  }
  return program;
}

function starName(ratio: number): string {
  if (ratio < 0.56) return "{8/3}";
  if (ratio < 0.84) return "{8/2}";
  return "≈ octagon";
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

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

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });
    if (!gl) {
      showFallback();
      return;
    }

    let program: WebGLProgram;
    try {
      program = createProgram(gl);
    } catch (error) {
      console.error("[girih-field]", error);
      showFallback();
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.useProgram(program);

    const loc = Object.fromEntries(
      UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
    ) as Record<UniformName, WebGLUniformLocation | null>;

    gl.uniform3f(loc.uInk, ...INK);
    gl.uniform3f(loc.uLine, ...LINE);
    gl.uniform3f(loc.uLapis, ...LAPIS);

    const reduced = prefersReducedMotion();
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let running = false;
    let raf = 0;
    let disposed = false;
    const start = performance.now();

    // Lamp state in CSS pixels relative to the container (y from top).
    const lamp = { x: 0, y: 0, tx: 0, ty: 0, on: 0, targetOn: 0 };
    let lastPointerAt = -Infinity;
    let lastReadoutAt = 0;
    let lastReadout = "";

    const scrollProgress = () => {
      const rect = container.getBoundingClientRect();
      if (rect.height <= 0) return 0;
      return Math.min(1, Math.max(0, -rect.top / rect.height));
    };

    const draw = (now: number) => {
      const t = reduced ? 0 : (now - start) / 1000;
      const exit = scrollProgress();
      const inner = reduced ? GIRIH_INNER_CLASSIC : girihInnerAt(t, exit);
      const reveal = reduced ? 1 : Math.min(1, easeOutCubic((now - start) / REVEAL_MS));

      const idle = now - lastPointerAt > IDLE_BEFORE_AUTOLAMP_MS;
      if (!reduced && idle) {
        // Autonomous lamp drifts across the right half (and on touch devices).
        lamp.tx = width * (0.68 + 0.2 * Math.sin(t * 0.21));
        lamp.ty = height * (0.42 + 0.26 * Math.sin(t * 0.33 + 1.3));
        lamp.targetOn = 0.85;
      }
      const follow = idle ? 0.025 : 0.14;
      lamp.x += (lamp.tx - lamp.x) * follow;
      lamp.y += (lamp.ty - lamp.y) * follow;
      lamp.on += (lamp.targetOn - lamp.on) * 0.05;

      const cell = width < 640 ? 64 : width < 1100 ? 84 : 104;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(loc.uRes, canvas.width, canvas.height);
      gl.uniform1f(loc.uTime, t);
      gl.uniform2f(loc.uLamp, lamp.x * dpr, (height - lamp.y) * dpr);
      gl.uniform1f(loc.uLampOn, reduced ? 0 : lamp.on);
      gl.uniform1f(loc.uInner, inner);
      gl.uniform1f(loc.uCell, cell * dpr);
      gl.uniform1f(loc.uLineW, Math.max(1, 1.1 * dpr));
      gl.uniform1f(loc.uReveal, reveal);
      gl.uniform2f(loc.uOrigin, width * 0.72 * dpr, height * 0.55 * dpr);
      gl.uniform1f(loc.uFadeAxis, width < 900 ? 1 : 0);
      gl.uniform1f(loc.uExit, exit);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const report = readoutRef.current;
      if (report && now - lastReadoutAt > 160) {
        lastReadoutAt = now;
        const ratio = inner / GIRIH_OUTER;
        const text = `r/R ${ratio.toFixed(3)} · ${starName(ratio)}`;
        if (text !== lastReadout) {
          lastReadout = text;
          report(text);
        }
      }
    };

    const loop = (now: number) => {
      if (!running || disposed) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const setRunning = (active: boolean) => {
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
        if (lamp.x === 0 && lamp.y === 0) {
          lamp.x = lamp.tx = width * 0.72;
          lamp.y = lamp.ty = height * 0.5;
        }
        if (reduced || !running) draw(performance.now());
      },
      onVisibilityChange: setRunning,
    });

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer || event.pointerType !== "mouse") return;
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (y < 0 || y > rect.height) {
        lamp.targetOn = 0.25;
        return;
      }
      lamp.tx = x;
      lamp.ty = y;
      lamp.targetOn = 1;
      lastPointerAt = performance.now();
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setRunning(false);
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
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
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
