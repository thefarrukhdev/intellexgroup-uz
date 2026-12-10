import type { MetadataRoute } from "next";
import { SITE_URL, VENTURE_IDS } from "@/config/company";
import { routing } from "@/i18n/routing";

const ROUTES = [
  "",
  ...VENTURE_IDS.map((id) => `/work/${id}`),
  "/faq",
  "/privacy",
  "/terms",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const lastModified = new Date();

  for (const route of ROUTES) {
    for (const locale of routing.locales) {
      entries.push({
        url: `${SITE_URL}/${locale}${route}`,
        lastModified,
        changeFrequency: route === "" ? "weekly" : "monthly",
        priority: route === "" ? 1 : route.startsWith("/work/") ? 0.8 : 0.5,
      });
    }
  }

  return entries;
}
