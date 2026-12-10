import { describe, expect, it } from "vitest";
import { formatIndex } from "./format";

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
