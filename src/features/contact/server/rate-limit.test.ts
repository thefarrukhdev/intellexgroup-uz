import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

function setup(overrides: { max?: number; maxEntries?: number } = {}) {
  let time = 1_000_000;
  const limiter = createRateLimiter({
    windowMs: 60_000,
    max: overrides.max ?? 3,
    maxEntries: overrides.maxEntries ?? 100,
    now: () => time,
  });
  return {
    limiter,
    advance: (ms: number) => {
      time += ms;
    },
  };
}

describe("createRateLimiter", () => {
  it("allows up to max hits per window, then limits", () => {
    const { limiter } = setup();
    expect([1, 2, 3].map(() => limiter.hit("a").limited)).toEqual([false, false, false]);
    expect(limiter.hit("a")).toEqual({ limited: true, retryAfterSeconds: 60 });
  });

  it("tracks keys independently", () => {
    const { limiter } = setup({ max: 1 });
    limiter.hit("a");
    expect(limiter.hit("a").limited).toBe(true);
    expect(limiter.hit("b").limited).toBe(false);
  });

  it("reports a decreasing retryAfter rounded up to whole seconds", () => {
    const { limiter, advance } = setup({ max: 1 });
    limiter.hit("a");
    advance(59_001);
    expect(limiter.hit("a")).toEqual({ limited: true, retryAfterSeconds: 1 });
  });

  it("resets after the window elapses", () => {
    const { limiter, advance } = setup({ max: 1 });
    limiter.hit("a");
    advance(60_000);
    expect(limiter.hit("a").limited).toBe(false);
    expect(limiter.hit("a").limited).toBe(true);
  });

  it("bounds memory by evicting the oldest key", () => {
    const { limiter } = setup({ max: 1, maxEntries: 2 });
    limiter.hit("a");
    limiter.hit("b");
    limiter.hit("c"); // evicts "a"
    expect(limiter.hit("a").limited).toBe(false); // fresh window; evicts "b"
    expect(limiter.hit("c").limited).toBe(true);
    expect(limiter.hit("b").limited).toBe(false);
  });

  it("prunes expired entries before evicting live ones", () => {
    const { limiter, advance } = setup({ max: 1, maxEntries: 2 });
    limiter.hit("old");
    advance(30_000);
    limiter.hit("live");
    advance(30_000); // "old" expired, "live" still active
    limiter.hit("new");
    expect(limiter.hit("live").limited).toBe(true);
  });

  it("rejects invalid options", () => {
    expect(() => createRateLimiter({ windowMs: 0, max: 1, maxEntries: 1 })).toThrow(RangeError);
    expect(() => createRateLimiter({ windowMs: 1, max: 1.5, maxEntries: 1 })).toThrow(RangeError);
  });
});
