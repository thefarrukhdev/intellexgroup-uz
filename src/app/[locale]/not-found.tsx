import { useTranslations } from "next-intl";
import { GIRIH_INNER_MIN } from "@/features/girih/geometry";
import { GirihPattern } from "@/features/girih/girih-pattern";
import { PillLink } from "@/components/ui/pill";
import { Section } from "@/components/ui/section";

export default function LocaleNotFound() {
  const t = useTranslations("NotFound");

  return (
    <Section
      tone="dark"
      className="relative isolate flex min-h-[100svh] items-end overflow-hidden pt-32 pb-20"
    >
      <GirihPattern
        cell={140}
        inner={GIRIH_INNER_MIN}
        className="-z-10 [mask-image:radial-gradient(ellipse_60%_70%_at_70%_40%,black,transparent)] text-paper"
        strokeOpacity={0.18}
      />
      <div className="shell">
        <p className="font-mono text-sm text-lapis-bright">404</p>
        <h1 className="mt-6 max-w-[14ch] text-[min(11.5vw,2.75rem)] display sm:text-[clamp(2.75rem,8vw,7rem)]">
          {t("title")}
        </h1>
        <p className="mt-6 max-w-md text-lg text-paper/65">{t("body")}</p>
        <PillLink href="/" surface="dark" className="mt-10">
          ← {t("home")}
        </PillLink>
      </div>
    </Section>
  );
}
