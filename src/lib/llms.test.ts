import { describe, expect, it } from "vitest";
import { COMPANY, SITE_URL } from "@/config/site";
import { TEAM } from "@/content/team";
import { VENTURES } from "@/content/ventures";
import { llmsFull, llmsIndex } from "./llms";

describe.each([
  ["llms.txt", llmsIndex()],
  ["llms-full.txt", llmsFull()],
])("%s", (_name, text) => {
  it("opens with the name and a one-line summary", () => {
    expect(text).toMatch(/^# INTELLEX .*\n\n> \S/);
  });

  it("names every product, person and contact", () => {
    for (const { name, url } of VENTURES) {
      expect(text).toContain(name);
      expect(text).toContain(url);
    }
    for (const { id, name } of TEAM) {
      expect(text).toContain(name);
      expect(text).toContain(`${SITE_URL}/en/team/${id}`);
    }
    expect(text).toContain(COMPANY.email.display);
    expect(text).toContain(COMPANY.tin);
  });

  it("has no unfilled values", () => {
    expect(text).not.toMatch(/undefined|\[object Object\]|NaN/);
  });
});
