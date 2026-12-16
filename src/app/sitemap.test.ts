import { describe, expect, it } from "vitest";
import { routing } from "@/i18n/routing";
import { TEAM_IDS } from "@/content/team";
import { VENTURE_IDS } from "@/content/ventures";
import { localizedLanguages, localizedUrl } from "@/lib/seo";
import sitemap from "./sitemap";

describe("sitemap", () => {
  const entries = sitemap();
  const paths = [
    "",
    ...VENTURE_IDS.map((id) => `/work/${id}`),
    ...TEAM_IDS.map((id) => `/team/${id}`),
    "/faq",
    "/privacy",
    "/terms",
  ];

  it("has one entry per route and locale", () => {
    expect(entries).toHaveLength(paths.length * routing.locales.length);
  });

  it("uses the same URLs and hreflang map as page metadata", () => {
    for (const path of paths) {
      for (const locale of routing.locales) {
        const entry = entries.find((item) => item.url === localizedUrl(locale, path));
        expect(entry?.alternates?.languages).toEqual(localizedLanguages(path));
      }
    }
  });

  it("has unique URLs", () => {
    expect(new Set(entries.map((e) => e.url)).size).toBe(entries.length);
  });
});
