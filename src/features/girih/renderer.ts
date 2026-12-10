/**
 * GL side of the live girih field: owns the program, VAO and uniforms, and
 * draws one fullscreen triangle per frame from plain numbers. No DOM, no time.
 */
import { girihCellSize } from "@/features/girih/geometry";
import type { LampState } from "@/features/girih/lamp";
import { GIRIH_FRAGMENT, GIRIH_UNIFORMS, GIRIH_VERTEX } from "@/features/girih/shader";
import { createProgram, getUniforms } from "@/features/girih/webgl";

type Rgb = readonly [number, number, number];

const INK: Rgb = [0.039, 0.043, 0.055];
const LINE: Rgb = [0.93, 0.92, 0.89];
const LAPIS: Rgb = [0.24, 0.4, 0.98];

export const GIRIH_CONTEXT_ATTRIBUTES: WebGLContextAttributes = {
  alpha: false,
  antialias: false,
  depth: false,
  stencil: false,
  powerPreference: "low-power",
  preserveDrawingBuffer: false,
};

/** Everything a frame needs. Lengths are CSS pixels; y grows downward. */
export interface GirihFrame {
  width: number;
  height: number;
  dpr: number;
  time: number;
  inner: number;
  reveal: number;
  exit: number;
  lamp: LampState;
}

export interface GirihRenderer {
  draw(frame: GirihFrame): void;
  dispose(): void;
}

/** Throws (with the GL info log) if the program fails to compile or link. */
export function createGirihRenderer(gl: WebGL2RenderingContext): GirihRenderer {
  const program = createProgram(gl, GIRIH_VERTEX, GIRIH_FRAGMENT);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.useProgram(program);

  const u = getUniforms(gl, program, GIRIH_UNIFORMS);
  gl.uniform3f(u.uInk, ...INK);
  gl.uniform3f(u.uLine, ...LINE);
  gl.uniform3f(u.uLapis, ...LAPIS);

  return {
    draw(f) {
      const { width: w, height: h, dpr } = f;
      const { width: pw, height: ph } = gl.canvas;
      gl.viewport(0, 0, pw, ph);
      gl.uniform2f(u.uRes, pw, ph);
      gl.uniform1f(u.uTime, f.time);
      // GL's y axis points up.
      gl.uniform2f(u.uLamp, f.lamp.x * dpr, (h - f.lamp.y) * dpr);
      gl.uniform1f(u.uLampOn, f.lamp.on);
      gl.uniform1f(u.uInner, f.inner);
      gl.uniform1f(u.uCell, girihCellSize(w) * dpr);
      gl.uniform1f(u.uLineW, Math.max(1, 1.1 * dpr));
      gl.uniform1f(u.uReveal, f.reveal);
      gl.uniform2f(u.uOrigin, w * 0.72 * dpr, h * 0.55 * dpr);
      gl.uniform1f(u.uFadeAxis, w < 900 ? 1 : 0);
      gl.uniform1f(u.uExit, f.exit);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
