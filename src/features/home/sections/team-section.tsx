import { useTranslations } from "next-intl";
import { TEAM } from "@/content/team";
import { TeamGrid } from "@/features/team/components/team-grid";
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
        <TeamGrid members={members} className="mt-16 sm:mt-24" />
      </div>
    </Section>
  );
}
