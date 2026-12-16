import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { resolveLocale, type LocalePageProps } from "@/i18n/page-props";
import { SITE_HOST } from "@/config/site";
import { TEAM_IDS, getMemberWithNext, isTeamId } from "@/content/team";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/features/og/og-image";

export const alt = "INTELLEX Group — team";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => TEAM_IDS.map((slug) => ({ locale, slug })));
}

/** Share card for a team profile: name and role. */
export default async function Image({ params }: LocalePageProps<{ slug: string }>) {
  const [locale, { slug }] = await Promise.all([resolveLocale(params), params]);
  if (!isTeamId(slug)) notFound();

  const { member } = getMemberWithNext(slug);
  const t = await getTranslations({ locale, namespace: "Team" });

  return renderOgImage({
    kicker: t("kicker"),
    title: [member.name],
    subtitle: t(`members.${slug}.role`),
    domain: SITE_HOST,
  });
}
