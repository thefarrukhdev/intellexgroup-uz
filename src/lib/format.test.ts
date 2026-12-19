import { describe, expect, it } from "vitest";
import { clip, formatIndex } from "./format";

describe("formatIndex", () => {
  it("zero-pads to two digits by default", () => {
    expect(formatIndex(1)).toBe("01");
    expect(formatIndex(12)).toBe("12");
  });

  it("never truncates and honours a custom width", () => {
    expect(formatIndex(123)).toBe("123");
    expect(formatIndex(7, 3)).toBe("007");
  });
});

describe("clip", () => {
  it("leaves short text alone", () => {
    expect(clip("Short.", 20)).toBe("Short.");
  });

  it("ends on the last whole sentence that fits", () => {
    expect(clip("First sentence here. Second one is long.", 30)).toBe("First sentence here.");
  });

  it("otherwise ends on a word, within the limit", () => {
    const result = clip("one two three, four five six seven", 16);
    expect(result).toBe("one two three…");
    expect(result.length).toBeLessThanOrEqual(16);
  });
});
