import { describe, expect, it } from "vitest";
import { HOME_SECTIONS, sectionNumber } from "./navigation";

describe("sectionNumber", () => {
  it("numbers home sections in page order from 1", () => {
    HOME_SECTIONS.forEach((id, index) => expect(sectionNumber(id)).toBe(index + 1));
  });

  it("puts the closing call to action after every section", () => {
    expect(sectionNumber("closing")).toBe(HOME_SECTIONS.length + 1);
  });
});
