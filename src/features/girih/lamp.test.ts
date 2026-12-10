import { describe, expect, it } from "vitest";
import {
  LAMP_DRIFT,
  LAMP_FADE,
  LAMP_FOLLOW,
  LAMP_IDLE_MS,
  LAMP_ON_AUTONOMOUS,
  LAMP_ON_DIMMED,
  LAMP_ON_POINTER,
  autonomousTarget,
  createLamp,
} from "@/features/girih/lamp";

const W = 1000;
const H = 600;

describe("createLamp", () => {
  it("homes once at the resting spot", () => {
    const lamp = createLamp({ autonomous: false });
    lamp.home(W, H);
    lamp.home(10, 10);
    const state = lamp.step(0, 0, W, H);
    expect(state.x).toBeCloseTo(W * 0.72);
    expect(state.y).toBeCloseTo(H * 0.5);
  });

  it("eases toward the pointer by the follow factor", () => {
    const lamp = createLamp();
    lamp.home(W, H);
    lamp.pointTo(100, 100, 1000);
    const x0 = W * 0.72;
    const first = lamp.step(1016, 1, W, H);
    expect(first.x).toBeCloseTo(x0 + (100 - x0) * LAMP_FOLLOW);

    let state = first;
    for (let i = 1; i < 200; i += 1) state = lamp.step(1016 + i, 1, W, H);
    expect(state.x).toBeCloseTo(100, 3);
    expect(state.y).toBeCloseTo(100, 3);
  });

  it("switches to the autonomous path after the idle threshold", () => {
    const lamp = createLamp();
    lamp.home(W, H);
    lamp.pointTo(100, 100, 0);

    const before = lamp.step(LAMP_IDLE_MS, 5, W, H);
    // Still following the pointer at exactly the threshold.
    expect(before.x).toBeCloseTo(W * 0.72 + (100 - W * 0.72) * LAMP_FOLLOW);

    const target = autonomousTarget(5, W, H);
    const after = lamp.step(LAMP_IDLE_MS + 1, 5, W, H);
    expect(after.x).toBeCloseTo(before.x + (target.x - before.x) * LAMP_DRIFT);
    expect(after.y).toBeCloseTo(before.y + (target.y - before.y) * LAMP_DRIFT);
  });

  it("is autonomous from the start when no pointer has been seen", () => {
    const lamp = createLamp();
    let state = lamp.step(0, 0, W, H);
    for (let i = 1; i < 2000; i += 1) state = lamp.step(i, 0, W, H);
    const target = autonomousTarget(0, W, H);
    expect(state.x).toBeCloseTo(target.x, 3);
    expect(state.y).toBeCloseTo(target.y, 3);
    expect(state.on).toBeCloseTo(LAMP_ON_AUTONOMOUS, 3);
  });

  it("never wanders when autonomy is disabled", () => {
    const lamp = createLamp({ autonomous: false });
    lamp.home(W, H);
    let state = lamp.step(0, 0, W, H);
    for (let i = 1; i < 100; i += 1) state = lamp.step(i * 1000, i, W, H);
    expect(state.x).toBeCloseTo(W * 0.72);
    expect(state.on).toBe(0);
  });

  it("converges intensity toward the target with the fade factor", () => {
    const lamp = createLamp({ autonomous: false });
    lamp.pointTo(0, 0, 0);
    const first = lamp.step(1, 0, W, H);
    expect(first.on).toBeCloseTo(LAMP_ON_POINTER * LAMP_FADE);

    let state = first;
    for (let i = 2; i < 300; i += 1) state = lamp.step(i, 0, W, H);
    expect(state.on).toBeCloseTo(LAMP_ON_POINTER, 4);

    lamp.dim();
    for (let i = 300; i < 600; i += 1) state = lamp.step(i, 0, W, H);
    expect(state.on).toBeCloseTo(LAMP_ON_DIMMED, 4);
  });
});

describe("autonomousTarget", () => {
  it("stays inside the field, biased to the right half", () => {
    for (let t = 0; t < 120; t += 0.5) {
      const { x, y } = autonomousTarget(t, W, H);
      expect(x).toBeGreaterThanOrEqual(W * 0.48 - 1e-9);
      expect(x).toBeLessThanOrEqual(W * 0.88 + 1e-9);
      expect(y).toBeGreaterThanOrEqual(H * 0.16 - 1e-9);
      expect(y).toBeLessThanOrEqual(H * 0.68 + 1e-9);
    }
  });
});
