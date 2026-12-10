import { useTranslations } from "next-intl";
import { sectionNumber } from "@/config/navigation";
import { COMPANY } from "@/config/site";
import { COMPANY_METRICS } from "@/content/metrics";
import { MetaList } from "@/components/ui/meta-list";
import { Reveal } from "@/components/ui/reveal";
import { RollingNumber } from "@/components/ui/rolling-number";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";

export function CompanySection() {
  const t = useTranslations("About");

  const facts = [
    { label: t("legalNameLabel"), value: COMPANY.legalName },
    { label: t("tinLabel"), value: COMPANY.tin },
    { label: t("addressLabel"), value: COMPANY.legalAddress },
    { label: t("phoneLabel"), value: COMPANY.phone.display, href: COMPANY.phone.href },
    { label: t("emailLabel"), value: COMPANY.email.display, href: COMPANY.email.href },
  ];

  return (
    <Section id="company" tone="light" className="py-28 sm:py-40">
      <div className="shell">
        <SectionHeader number={sectionNumber("company")} kicker={t("kicker")} title={t("title")}>
          <div className="mt-8 grid gap-6 text-base leading-relaxed text-stone-dark sm:grid-cols-2">
            <p>{t("p1")}</p>
            <p>{t("p2")}</p>
          </div>
        </SectionHeader>

        <dl className="mt-20 grid grid-cols-2 border-t border-[var(--line-light)] md:grid-cols-4">
          {COMPANY_METRICS.map((metric, index) => (
            <Reveal
              key={metric.id}
              delayMs={index * 80}
              className="flex flex-col-reverse justify-between gap-6 border-b border-[var(--line-light)] py-8 pr-4 md:border-r md:border-b-0 md:pl-6 md:first:pl-0 md:last:border-r-0"
            >
              <dt className="text-sm text-stone-dark">{t(`metrics.${metric.id}`)}</dt>
              <dd className="font-serif text-7xl leading-none tracking-[-0.03em] sm:text-8xl">
                <RollingNumber value={metric.value} />
                <span className="text-lapis">{metric.suffix}</span>
              </dd>
            </Reveal>
          ))}
        </dl>

        <MetaList
          items={facts}
          className="mt-16 grid gap-x-10 gap-y-6 border-t border-[var(--line-light)] pt-10 text-sm sm:grid-cols-2 lg:grid-cols-5"
        />
      </div>
    </Section>
  );
}
