import { getTranslations } from "next-intl/server";
import { SITE_HOST } from "@/config/site";
import { resolveLocale, type LocalePageProps } from "@/i18n/page-props";
import { renderOgImage } from "@/features/og/og-image";
import { LEGAL_META_KEYS, type LegalRoute } from "@/features/legal/legal-page";

/** Share card for a legal/help route: its own title and description. */
export async function legalOgImage(route: LegalRoute, params: LocalePageProps["params"]) {
  const locale = await resolveLocale(params);
  const [meta, hero] = await Promise.all([
    getTranslations({ locale, namespace: "Metadata" }),
    getTranslations({ locale, namespace: "Hero" }),
  ]);

  return renderOgImage({
    kicker: hero("eyebrow"),
    title: [meta(LEGAL_META_KEYS[route].title)],
    subtitle: meta(LEGAL_META_KEYS[route].description),
    domain: SITE_HOST,
  });
}
