import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/config/site";
import { TEAM } from "@/content/team";
import { VENTURES } from "@/content/ventures";
import type { AppLocale } from "@/i18n/routing";
import { localizedLanguages, localizedUrl } from "@/lib/seo";

interface RouteSpec {
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
  /** Pictures on the page, as site-relative paths, for image search. */
  images?: (locale: AppLocale) => readonly string[];
}

const ROUTES: readonly RouteSpec[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  ...VENTURES.map(({ id, screens }) => ({
    path: `/work/${id}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
    images: (locale: AppLocale) => screens.map((screen) => screen.src[locale]),
  })),
  ...TEAM.map(({ id, photo }) => ({
    path: `/team/${id}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
    images: () => [photo],
  })),
  ...["/faq", "/privacy", "/terms"].map((path) => ({
    path,
    changeFrequency: "yearly" as const,
    priority: 0.4,
  })),
];

// No `lastModified`: a build timestamp would mark every page as changed on every deploy,
// and search engines stop trusting dates that are not true.
export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.flatMap(({ path, changeFrequency, priority, images }) =>
    routing.locales.map((locale) => ({
      url: localizedUrl(locale, path),
      changeFrequency,
      priority,
      alternates: { languages: localizedLanguages(path) },
      images: images?.(locale).map((image) => `${SITE_URL}${image}`),
    })),
  );
}
