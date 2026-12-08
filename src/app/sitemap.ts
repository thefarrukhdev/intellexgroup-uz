import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/company";
import { routing } from "@/i18n/routing";

const ROUTES = ["", "/faq", "/privacy", "/terms"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const lastModified = new Date();

  for (const route of ROUTES) {
    for (const locale of routing.locales) {
      entries.push({
        url: `${SITE_URL}/${locale}${route}`,
        lastModified,
        changeFrequency: route === "" ? "weekly" : "monthly",
        priority: route === "" ? 1 : 0.6,
      });
    }
  }

  return entries;
}
