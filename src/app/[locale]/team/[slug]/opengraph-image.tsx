import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { resolveLocale, type LocalePageProps } from "@/i18n/page-props";
import { SITE_HOST } from "@/config/site";
import { TEAM_IDS, getMemberWithNext, isTeamId } from "@/content/team";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/features/og/og-image";

export const alt = "INTELLEX — team";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => TEAM_IDS.map((slug) => ({ locale, slug })));
}

/** Share card for a team profile: name, role and the portrait, greyscale like the site. */
export default async function Image({ params }: LocalePageProps<{ slug: string }>) {
  const [locale, { slug }] = await Promise.all([resolveLocale(params), params]);
  if (!isTeamId(slug)) notFound();

  const { member } = getMemberWithNext(slug);
  const t = await getTranslations({ locale, namespace: "Team" });

  // "Farangiz Murodova" is set on two lines: given name in paper, family name in the accent.
  const [given, ...family] = member.name.split(" ");

  return renderOgImage({
    kicker: t("kicker"),
    title: family.length > 0 ? [given ?? member.name, family.join(" ")] : [member.name],
    subtitle: t(`members.${slug}.role`),
    domain: SITE_HOST,
    visual: { src: member.photo, width: 400, height: 500, grayscale: true },
  });
}
