import { describe, expect, it } from "vitest";
import { SITE_URL } from "@/config/site";
import { routing } from "@/i18n/routing";
import {
  localizedLanguages,
  localizedUrl,
  organizationJsonLd,
  pageMetadata,
  serializeJsonLd,
} from "./seo";

describe("localizedUrl", () => {
  it("joins origin, locale and path", () => {
    expect(localizedUrl("ru", "/faq")).toBe(`${SITE_URL}/ru/faq`);
    expect(localizedUrl("en")).toBe(`${SITE_URL}/en`);
  });
});

describe("localizedLanguages", () => {
  it("lists every locale plus x-default on the default locale", () => {
    const languages = localizedLanguages("/work/baito");
    expect(Object.keys(languages).sort()).toEqual([...routing.locales, "x-default"].sort());
    expect(languages["x-default"]).toBe(localizedUrl(routing.defaultLocale, "/work/baito"));
  });
});

describe("pageMetadata", () => {
  const meta = pageMetadata({ locale: "ru", path: "/faq", title: "FAQ", description: "Ответы" });

  it("canonicalises to the page itself, not the home page", () => {
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/ru/faq`);
    expect(meta.alternates?.languages).toEqual(localizedLanguages("/faq"));
  });

  it("sets a complete Open Graph block so the layout's is never inherited", () => {
    expect(meta.openGraph).toMatchObject({
      url: `${SITE_URL}/ru/faq`,
      title: "FAQ",
      description: "Ответы",
      locale: "ru",
      type: "website",
    });
    // The card image is supplied by opengraph-image files; an explicit
    // `images` here would override them.
    expect(meta.openGraph).not.toHaveProperty("images");
  });

  it("supports article pages", () => {
    const article = pageMetadata({
      locale: "en",
      path: "/work/safaar",
      title: "t",
      description: "d",
      type: "article",
    });
    expect(article.openGraph).toMatchObject({ type: "article" });
  });
});

describe("serializeJsonLd", () => {
  it("cannot close the surrounding script element", () => {
    const json = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ name: "</script><script>alert(1)</script>" });
  });
});

describe("organizationJsonLd", () => {
  it("describes the organisation at the canonical origin", () => {
    const data = organizationJsonLd();
    expect(data["@type"]).toBe("Organization");
    expect(data.url).toBe(SITE_URL);
    expect(data.logo.startsWith(SITE_URL)).toBe(true);
  });
});
