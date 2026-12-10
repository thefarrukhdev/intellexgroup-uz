import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { compareCatalogues, leafPaths } from "./message-parity";

describe("leafPaths", () => {
  it("flattens nested objects and arrays", () => {
    expect(leafPaths({ a: { b: "x", c: ["y", { d: "z" }] } })).toEqual([
      "a.b",
      "a.c[0]",
      "a.c[1].d",
    ]);
  });
});

describe("compareCatalogues", () => {
  it("reports missing and extra keys", () => {
    const [report] = compareCatalogues({ a: "1", b: "2" }, { uz: { a: "1", c: "3" } });
    expect(report).toEqual({ locale: "uz", missing: ["b"], extra: ["c"] });
  });

  it("finds the shipped catalogues in parity", () => {
    const load = (locale: string) =>
      JSON.parse(readFileSync(join(__dirname, "..", "src", "messages", `${locale}.json`), "utf8"));
    for (const report of compareCatalogues(load("en"), { uz: load("uz"), ru: load("ru") })) {
      expect(report, report.locale).toEqual({ locale: report.locale, missing: [], extra: [] });
    }
  });
});
