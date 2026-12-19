import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { resolveLocale, setPageLocale, type LocalePageProps } from "@/i18n/page-props";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { TEAM_IDS, getMemberWithNext, isTeamId } from "@/content/team";
import { GirihPattern } from "@/features/girih/girih-pattern";
import { TiltedPhoto } from "@/features/team/components/tilted-photo";
import { TeamContact } from "@/features/team/components/team-contact";
import { TeamLinks } from "@/features/team/components/team-links";
import { Section } from "@/components/ui/section";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo";
import { profileJsonLd } from "@/lib/structured-data";

/** Start offset (ms) of one step of the profile intro; see `.intro-*` in globals.css. */
const at = (ms: number) => ({ "--at": `${ms}ms` }) as CSSProperties;

type TeamMemberPageProps = LocalePageProps<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => TEAM_IDS.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: TeamMemberPageProps): Promise<Metadata> {
  const [locale, { slug }] = await Promise.all([resolveLocale(params), params]);
  if (!isTeamId(slug)) notFound();
  const { member } = getMemberWithNext(slug);
  const t = await getTranslations({ locale, namespace: "Team" });
  return pageMetadata({
    locale,
    path: `/team/${slug}`,
    title: `${member.name} — ${t(`members.${slug}.role`)}`,
    description: t(`members.${slug}.bio`),
  });
}

export default async function TeamMemberPage({ params }: TeamMemberPageProps) {
  const [locale, { slug }] = await Promise.all([setPageLocale(params), params]);
  if (!isTeamId(slug)) notFound();

  const { member, next } = getMemberWithNext(slug);
  const t = await getTranslations("Team");
  const role = t(`members.${slug}.role`);

  return (
    <article>
      <JsonLd
        data={profileJsonLd({
          locale,
          member,
          role,
          bio: t(`members.${slug}.bio`),
          teamLabel: t("kicker"),
        })}
      />
      <Section
        as="header"
        tone="dark"
        // Short desktop windows (1366x768 laptops minus browser chrome) trade padding for content.
        className="relative isolate flex min-h-svh flex-col overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28 lg:[@media(max-height:45rem)]:pt-24 lg:[@media(max-height:45rem)]:pb-10"
      >
        <GirihPattern
          className="intro-fade -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] text-paper"
          strokeOpacity={0.1}
          interlaceOpacity={0.04}
        />
        <div className="shell flex w-full flex-1 flex-col">
          <div className="intro-fade" style={at(100)}>
            <Link href="/#team" className="link-draw label text-paper/60">
              ← {t("back")}
            </Link>
          </div>
          <span
            aria-hidden="true"
            className="intro-rule mt-6 block h-px bg-paper/15"
            style={at(150)}
          />

          <div className="flex flex-1 flex-col justify-center pt-10 lg:[@media(max-height:45rem)]:pt-6">
            <div className="grid items-end gap-10 md:grid-cols-12">
              <div className="md:col-span-4">
                {/* Width capped from the screen height (the frame is 4:5), so a landscape phone
                  or a short laptop never gets a portrait taller than the screen. */}
                <div
                  className="intro-photo max-w-[max(14rem,calc((100svh-8rem)*0.8))] lg:max-w-[max(15rem,calc((100svh-17rem)*0.8))]"
                  style={at(250)}
                >
                  <TiltedPhoto
                    src={member.photo}
                    alt={`${member.name} — ${role}`}
                    priority
                    sizes="(min-width: 768px) 30vw, 100vw"
                    className="aspect-[4/5]"
                  />
                </div>
              </div>
              <div className="md:col-span-7 md:col-start-6">
                <p className="intro-rise label text-stone" style={at(700)}>
                  {role}
                </p>
                {/* Sized so the longest surname (Abdumannonov) fits a 320px screen on one line. */}
                <h1 className="mt-4 text-[min(11.5vw,2.75rem)] display sm:text-[clamp(2.75rem,6vw,5rem)]">
                  <span className="intro-mask">
                    <span style={at(800)}>{member.name}</span>
                  </span>
                </h1>
                <p
                  className="intro-rise mt-8 max-w-xl text-lg leading-relaxed text-pretty text-paper/75 sm:text-xl"
                  style={at(1000)}
                >
                  {t(`members.${slug}.bio`)}
                </p>
                <div className="intro-rise" style={at(1150)}>
                  <TeamLinks links={member.links} name={member.name} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="light" className="py-24 sm:py-32">
        <div className="shell grid gap-10 md:grid-cols-2">
          <TeamContact title={t("discussTitle")} cta={t("discussCta")} />
          {next.id !== member.id ? (
            <Link href={`/team/${next.id}`} className="group block md:text-right">
              <span className="label text-stone-dark">{t("next")}</span>
              <span className="mt-3 block text-[min(11vw,3rem)] display transition-colors group-hover:text-lapis md:text-[clamp(2rem,4.4vw,3.75rem)]">
                {next.name} →
              </span>
            </Link>
          ) : null}
        </div>
      </Section>
    </article>
  );
}
