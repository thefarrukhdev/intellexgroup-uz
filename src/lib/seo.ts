import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { COMPANY, SITE_URL } from "@/config/site";

const OG_IMAGE = {
  url: "/images/logo-intellex.png",
  width: 500,
  height: 500,
  alt: `${COMPANY.brandName} ${COMPANY.brandSub}`,
} as const;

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
 * inherits the layout's (home) canonical URL and preview.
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
      siteName: OG_IMAGE.alt,
      locale,
      images: [OG_IMAGE],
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
    logo: `${SITE_URL}${OG_IMAGE.url}`,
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
