import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { resolveLocale, type LocalePageProps } from "@/i18n/page-props";
import { SITE_HOST } from "@/config/site";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/features/og/og-image";

export const alt = "INTELLEX Group";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Share card for the home page and every page without a more specific one. */
export default async function Image({ params }: LocalePageProps) {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "Hero" });

  return renderOgImage({
    kicker: t("eyebrow"),
    title: t.raw("lines") as string[],
    domain: SITE_HOST,
  });
}
