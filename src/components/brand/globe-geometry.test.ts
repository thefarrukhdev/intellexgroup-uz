import { describe, expect, it } from "vitest";
import { GLOBE, globeDots } from "@/components/brand/globe-geometry";

describe("globeDots", () => {
  const dots = globeDots(100, GLOBE.restRotationY);

  it("returns a lit, visible set of dots", () => {
    expect(dots.length).toBeGreaterThan(20);
  });

  it("keeps every dot inside the square", () => {
    for (const dot of dots) {
      expect(dot.cx - dot.rx).toBeGreaterThanOrEqual(-1);
      expect(dot.cx + dot.rx).toBeLessThanOrEqual(101);
      expect(dot.cy - dot.ry).toBeGreaterThanOrEqual(-1);
      expect(dot.cy + dot.ry).toBeLessThanOrEqual(101);
    }
  });

  it("uses valid colour and opacity ranges", () => {
    for (const dot of dots) {
      for (const channel of [dot.r, dot.g, dot.b]) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(255);
      }
      expect(dot.alpha).toBeGreaterThanOrEqual(0.28);
      expect(dot.alpha).toBeLessThanOrEqual(1);
    }
  });

  it("is deterministic and scales with the square", () => {
    expect(globeDots(100, 0.4)).toEqual(globeDots(100, 0.4));
    const big = globeDots(200, 0.4);
    const small = globeDots(100, 0.4);
    expect(big).toHaveLength(small.length);
    expect(big[0]?.cx).toBeCloseTo((small[0]?.cx ?? 0) * 2);
  });

  it("changes as the globe spins", () => {
    expect(globeDots(100, 0.4)).not.toEqual(globeDots(100, 0.9));
  });
});
