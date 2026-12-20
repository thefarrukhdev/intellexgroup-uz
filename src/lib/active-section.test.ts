import { describe, expect, it } from "vitest";
import { pickActiveSection } from "./active-section";

const boxes = (scrolled: number) =>
  [
    { id: "work", top: 1000 - scrolled, bottom: 2000 - scrolled },
    // A gap follows: a section that is not in the menu.
    { id: "process", top: 2000 - scrolled, bottom: 2500 - scrolled },
    { id: "team", top: 3000 - scrolled, bottom: 4000 - scrolled },
  ] as const;

describe("pickActiveSection", () => {
  it("picks none above the first section", () => {
    expect(pickActiveSection(boxes(0), 400)).toBeNull();
  });

  it("picks the section under the reading line", () => {
    expect(pickActiveSection(boxes(600), 400)).toBe("work");
    expect(pickActiveSection(boxes(1600), 400)).toBe("process");
  });

  it("keeps the previous section through content the menu does not list", () => {
    expect(pickActiveSection(boxes(2200), 400)).toBe("process");
  });

  it("picks none once the last section has passed", () => {
    expect(pickActiveSection(boxes(3600), 400)).toBeNull();
  });

  it("picks none without sections", () => {
    expect(pickActiveSection([], 400)).toBeNull();
  });
});
