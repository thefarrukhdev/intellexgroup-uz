import { describe, expect, it } from "vitest";
import {
  GIRIH_INNER_CLASSIC,
  GIRIH_INNER_MAX,
  GIRIH_INNER_MIN,
  GIRIH_OUTER,
  girihCellSize,
  girihInnerAt,
  girihReadout,
  girihTile,
  octagramPath,
  starName,
} from "@/features/girih/geometry";

function vertices(path: string): Array<[number, number]> {
  expect(path.startsWith("M")).toBe(true);
  expect(path.endsWith("Z")).toBe(true);
  return path
    .slice(1, -1)
    .split("L")
    .map((pair) => {
      const [x, y] = pair.split(" ").map(Number);
      return [x ?? Number.NaN, y ?? Number.NaN];
    });
}

describe("octagramPath", () => {
  it("emits 16 alternating outer/inner vertices and closes", () => {
    const points = vertices(octagramPath(10, 20, 5, 2));
    expect(points).toHaveLength(16);
    points.forEach(([x, y], i) => {
      expect(Math.hypot(x - 10, y - 20)).toBeCloseTo(i % 2 === 0 ? 5 : 2, 2);
    });
  });

  it("puts the first tip on the +x axis", () => {
    expect(vertices(octagramPath(0, 0, 1, 0.4))[0]).toEqual([1, 0]);
  });
});

describe("girihTile", () => {
  it("scales the main star to the tile size", () => {
    const tile = girihTile(120);
    expect(tile.size).toBe(120);
    const radii = vertices(tile.star).map(([x, y]) => Math.hypot(x - 60, y - 60));
    expect(Math.max(...radii)).toBeCloseTo(GIRIH_OUTER * 120, 2);
    expect(Math.min(...radii)).toBeCloseTo(GIRIH_INNER_CLASSIC * 120, 2);
  });

  it("draws one interlace star per corner", () => {
    expect(girihTile(80).interlace.match(/M/g)).toHaveLength(4);
  });

  it("honours a custom inner ratio", () => {
    const radii = vertices(girihTile(100, GIRIH_INNER_MIN).star).map(([x, y]) =>
      Math.hypot(x - 50, y - 50),
    );
    expect(Math.min(...radii)).toBeCloseTo(GIRIH_INNER_MIN * 100, 2);
  });
});

describe("girihInnerAt", () => {
  const times = Array.from({ length: 200 }, (_, i) => i * 0.37);
  const scrolls = [-1, 0, 0.25, 0.5, 0.75, 1, 2];

  it("stays within [MIN, MAX] for any time and scroll", () => {
    for (const t of times) {
      for (const s of scrolls) {
        const inner = girihInnerAt(t, s);
        expect(inner).toBeGreaterThanOrEqual(GIRIH_INNER_MIN);
        expect(inner).toBeLessThanOrEqual(GIRIH_INNER_MAX);
      }
    }
  });

  it("rises monotonically toward MAX as scroll goes to 1", () => {
    for (const t of times) {
      let previous = -Infinity;
      for (let s = 0; s <= 1.0001; s += 0.05) {
        const inner = girihInnerAt(t, s);
        expect(inner).toBeGreaterThanOrEqual(previous);
        previous = inner;
      }
      expect(girihInnerAt(t, 1)).toBeCloseTo(GIRIH_INNER_MAX, 10);
    }
  });

  it("clamps scroll outside [0, 1]", () => {
    expect(girihInnerAt(3, -5)).toBe(girihInnerAt(3, 0));
    expect(girihInnerAt(3, 5)).toBe(girihInnerAt(3, 1));
  });
});

describe("starName", () => {
  it.each([
    [0.42, "{8/3}"],
    [0.5599, "{8/3}"],
    [0.56, "{8/2}"],
    [GIRIH_INNER_CLASSIC / GIRIH_OUTER, "{8/2}"],
    [0.8399, "{8/2}"],
    [0.84, "≈ octagon"],
    [0.88, "≈ octagon"],
  ])("ratio %d → %s", (ratio, name) => {
    expect(starName(ratio)).toBe(name);
  });
});

describe("girihReadout", () => {
  it("formats r/R with three decimals and the star family", () => {
    expect(girihReadout(GIRIH_INNER_CLASSIC)).toBe("r/R 0.765 · {8/2}");
  });
});

describe("girihCellSize", () => {
  it("steps at 640 and 1100 px", () => {
    expect(girihCellSize(639)).toBe(64);
    expect(girihCellSize(640)).toBe(84);
    expect(girihCellSize(1099)).toBe(84);
    expect(girihCellSize(1100)).toBe(104);
  });
});
