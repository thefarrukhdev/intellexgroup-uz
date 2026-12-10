import { describe, expect, it } from "vitest";
import { VENTURES, VENTURE_IDS, getVentureWithNext, isVentureId, type VentureId } from "./ventures";

describe("isVentureId", () => {
  it("accepts known ids only", () => {
    for (const id of VENTURE_IDS) expect(isVentureId(id)).toBe(true);
    expect(isVentureId("unknown")).toBe(false);
    expect(isVentureId("")).toBe(false);
  });
});

describe("getVentureWithNext", () => {
  it("returns the venture, its index and the following one", () => {
    const [first, second] = VENTURES;
    if (!first || !second) throw new Error("expected at least two ventures");
    expect(getVentureWithNext(first.id)).toEqual({ venture: first, next: second, index: 0 });
  });

  it("wraps from the last venture to the first", () => {
    const last = VENTURES.at(-1);
    const first = VENTURES[0];
    if (!last || !first) throw new Error("expected ventures");
    expect(getVentureWithNext(last.id).next).toBe(first);
  });

  it("throws for an id outside the catalogue", () => {
    expect(() => getVentureWithNext("nope" as VentureId)).toThrow(/Unknown venture/);
  });
});

describe("catalogue integrity", () => {
  it("lists every id exactly once, in VENTURE_IDS order", () => {
    expect(VENTURES.map((v) => v.id)).toEqual([...VENTURE_IDS]);
  });

  it("gives every venture at least one screen", () => {
    for (const venture of VENTURES) expect(venture.screens.length).toBeGreaterThan(0);
  });
});
