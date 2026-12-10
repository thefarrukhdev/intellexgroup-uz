import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { COMPANY, SITE_URL } from "@/config/site";

const LOGO_PATH = "/images/logo-intellex.png";
const SITE_NAME = `${COMPANY.brandName} ${COMPANY.brandSub}`;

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
  locale: string;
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
  return {
    title,
    description,
    alternates: { canonical: url, languages: localizedLanguages(path) },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: SITE_NAME,
      locale,
      // No `images`: the opengraph-image file convention supplies a card per
      // page (explicit images here would override it, see features/og).
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** schema.org Organization for the legal entity. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: COMPANY.legalShort,
    legalName: COMPANY.legalName,
    url: SITE_URL,
    logo: `${SITE_URL}${LOGO_PATH}`,
    email: COMPANY.email.display,
    telephone: COMPANY.phone.display,
    foundingDate: String(COMPANY.founded),
    address: {
      "@type": "PostalAddress",
      streetAddress: COMPANY.legalAddress,
      addressLocality: "Samarkand",
      addressCountry: "UZ",
    },
    sameAs: [COMPANY.telegram.href, COMPANY.instagram.href],
  } as const;
}

/**
 * JSON for an inline <script type="application/ld+json">. Escapes "<" so a
 * value can never close the script element.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
