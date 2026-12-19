import { useTranslations } from "next-intl";
import { TEAM } from "@/content/team";
import { TeamCarousel } from "@/features/team/components/team-carousel";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";

export function TeamSection() {
  const t = useTranslations("Team");

  const members = TEAM.map((member) => ({
    id: member.id,
    name: member.name,
    role: t(`members.${member.id}.role`),
    photo: member.photo,
    href: `/team/${member.id}`,
  }));

  return (
    <Section id="team" tone="dark" className="py-28 sm:py-40">
      <div className="shell">
        <SectionHeader
          kicker={t("kicker")}
          title={t("title")}
          subtitle={t("subtitle")}
          surface="dark"
        />
        <TeamCarousel
          members={members}
          labels={{
            group: t("carouselLabel"),
            previous: t("carouselPrev"),
            next: t("carouselNext"),
            pause: t("carouselPause"),
            play: t("carouselPlay"),
          }}
          className="mt-10 sm:mt-24"
        />
      </div>
    </Section>
  );
}
