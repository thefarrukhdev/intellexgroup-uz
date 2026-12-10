/**
 * The "lamp": a soft light that eases toward the cursor and, after the pointer
 * has been idle for a while, drifts along an autonomous Lissajous path.
 * Pure state machine: numbers in, numbers out. Coordinates are CSS pixels
 * relative to the field (y grows downward); time is in milliseconds (`now`)
 * and seconds (`t`, scene time).
 */

/** Pointer silence before the lamp starts wandering on its own. */
export const LAMP_IDLE_MS = 2600;
/** Per-frame easing toward the target position while following the pointer. */
export const LAMP_FOLLOW = 0.14;
/** Per-frame easing toward the target position on the autonomous path. */
export const LAMP_DRIFT = 0.025;
/** Per-frame easing of the intensity toward its target. */
export const LAMP_FADE = 0.05;
/** Intensity while the pointer is over the field. */
export const LAMP_ON_POINTER = 1;
/** Intensity when the pointer leaves the field vertically. */
export const LAMP_ON_DIMMED = 0.25;
/** Intensity on the autonomous path. */
export const LAMP_ON_AUTONOMOUS = 0.85;

export interface LampState {
  readonly x: number;
  readonly y: number;
  /** Current intensity, 0..1. */
  readonly on: number;
}

export interface LampOptions {
  /** Wander on its own when idle. Disable for reduced motion. */
  autonomous?: boolean;
}

export interface Lamp {
  /** Place the lamp at its resting spot once; later calls are no-ops. */
  home(width: number, height: number): void;
  /** Aim at a pointer position and mark the pointer active at `now`. */
  pointTo(x: number, y: number, now: number): void;
  /** Lower intensity without moving (pointer left the field). */
  dim(): void;
  /** Advance one frame and return the eased state. */
  step(now: number, t: number, width: number, height: number): LampState;
}

/** Autonomous path: a slow Lissajous figure over the right half of the field. */
export function autonomousTarget(
  t: number,
  width: number,
  height: number,
): { x: number; y: number } {
  return {
    x: width * (0.68 + 0.2 * Math.sin(t * 0.21)),
    y: height * (0.42 + 0.26 * Math.sin(t * 0.33 + 1.3)),
  };
}

export function createLamp({ autonomous = true }: LampOptions = {}): Lamp {
  let x = 0;
  let y = 0;
  let tx = 0;
  let ty = 0;
  let on = 0;
  let targetOn = 0;
  let placed = false;
  let lastPointerAt = Number.NEGATIVE_INFINITY;

  return {
    home(width, height) {
      if (placed) return;
      placed = true;
      x = tx = width * 0.72;
      y = ty = height * 0.5;
    },

    pointTo(px, py, now) {
      tx = px;
      ty = py;
      targetOn = LAMP_ON_POINTER;
      lastPointerAt = now;
    },

    dim() {
      targetOn = LAMP_ON_DIMMED;
    },

    step(now, t, width, height) {
      const idle = now - lastPointerAt > LAMP_IDLE_MS;
      if (autonomous && idle) {
        const target = autonomousTarget(t, width, height);
        tx = target.x;
        ty = target.y;
        targetOn = LAMP_ON_AUTONOMOUS;
      }
      const follow = idle ? LAMP_DRIFT : LAMP_FOLLOW;
      x += (tx - x) * follow;
      y += (ty - y) * follow;
      on += (targetOn - on) * LAMP_FADE;
      return { x, y, on };
    },
  };
}
