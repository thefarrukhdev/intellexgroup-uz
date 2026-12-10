import { describe, expect, it } from "vitest";
import { GIRIH_INNER_CLASSIC, girihInnerAt } from "@/features/girih/geometry";
import { REVEAL_MS, sceneAt } from "@/features/girih/scene";

describe("sceneAt", () => {
  it("freezes a classic still frame for reduced motion", () => {
    expect(sceneAt(12_345, 0.7, true)).toEqual({ time: 0, inner: GIRIH_INNER_CLASSIC, reveal: 1 });
  });

  it("derives time, inner and an eased reveal", () => {
    const scene = sceneAt(REVEAL_MS / 2, 0.3, false);
    expect(scene.time).toBeCloseTo(REVEAL_MS / 2000);
    expect(scene.inner).toBe(girihInnerAt(scene.time, 0.3));
    expect(scene.reveal).toBeCloseTo(1 - 0.5 ** 3);
    expect(sceneAt(0, 0, false).reveal).toBe(0);
    expect(sceneAt(REVEAL_MS * 3, 0, false).reveal).toBe(1);
  });
});
