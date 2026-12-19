import type { Metadata } from "next";
import { routing, type AppLocale } from "@/i18n/routing";
import { COMPANY, SITE_URL } from "@/config/site";
import { clip } from "@/lib/format";

const SITE_NAME = COMPANY.brandName;

/** Open Graph wants a territory as well as a language. */
const OG_LOCALE: Record<AppLocale, string> = { uz: "uz_UZ", ru: "ru_RU", en: "en_US" };

/** Absolute URL of `path` (e.g. "/work/baito") in `locale`. */
export function localizedUrl(locale: string, path = ""): string {
  return `${SITE_URL}/${locale}${path}`;
}

/** hreflang map for a path that exists in every locale, including x-default. */
export function localizedLanguages(path = ""): Record<string, string> {
  return {
    ...Object.fromEntries(routing.locales.map((loc) => [loc, localizedUrl(loc, path)])),
    "x-default": localizedUrl(routing.defaultLocale, path),
  };
}

interface PageMetadataInput {
  locale: AppLocale;
  /** Path after the locale segment: "" for home, "/faq", "/work/baito". */
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
}

/**
 * Complete per-page metadata. Next merges metadata shallowly, so every page
 * must set its own `alternates` and `openGraph`; otherwise it silently
 * inherits the layout's (home) canonical URL and preview. The share image
 * comes from `opengraph-image.tsx` files, not from here.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  type = "website",
}: PageMetadataInput): Metadata {
  const url = localizedUrl(locale, path);
  // Search results and link previews cut long text mid-word; a profile bio can be long.
  const summary = clip(description, 200);
  return {
    title,
    description: summary,
    alternates: { canonical: url, languages: localizedLanguages(path) },
    openGraph: {
      type,
      url,
      title,
      description: summary,
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((other) => other !== locale).map((l) => OG_LOCALE[l]),
      // No `images`: the opengraph-image file convention supplies a card per
      // page (explicit images here would override it, see features/og).
    },
    twitter: { card: "summary_large_image", title, description: summary },
  };
}

/**
 * JSON for an inline <script type="application/ld+json">. Escapes "<" so a
 * value can never close the script element.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
