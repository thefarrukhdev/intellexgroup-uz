import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { resolveLocale, type LocalePageProps } from "@/i18n/page-props";
import { VENTURE_IDS, getVentureWithNext, isVentureId } from "@/content/ventures";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/features/og/og-image";

export const alt = "INTELLEX Group — case study";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => VENTURE_IDS.map((slug) => ({ locale, slug })));
}

/** Share card for a case study: product name, category and one-line summary. */
export default async function Image({ params }: LocalePageProps<{ slug: string }>) {
  const [locale, { slug }] = await Promise.all([resolveLocale(params), params]);
  if (!isVentureId(slug)) notFound();

  const { venture } = getVentureWithNext(slug);
  const t = await getTranslations({ locale, namespace: "Work" });

  return renderOgImage({
    kicker: `${t(`items.${slug}.category`)} · ${venture.domain}`,
    title: [venture.name],
    subtitle: t(`items.${slug}.tagline`),
    domain: venture.domain,
  });
}
