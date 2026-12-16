import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { TEAM_IDS } from "@/content/team";
import { VENTURE_IDS } from "@/content/ventures";
import { localizedLanguages, localizedUrl } from "@/lib/seo";

interface RouteSpec {
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
}

const ROUTES: readonly RouteSpec[] = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  ...VENTURE_IDS.map((id) => ({
    path: `/work/${id}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  })),
  ...TEAM_IDS.map((id) => ({
    path: `/team/${id}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  })),
  ...["/faq", "/privacy", "/terms"].map((path) => ({
    path,
    changeFrequency: "yearly" as const,
    priority: 0.4,
  })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return ROUTES.flatMap(({ path, changeFrequency, priority }) =>
    routing.locales.map((locale) => ({
      url: localizedUrl(locale, path),
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages: localizedLanguages(path) },
    })),
  );
}
