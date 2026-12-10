import { useTranslations } from "next-intl";
import { COMPANY, COMPANY_METRICS } from "@/config/company";
import { Reveal, SplitLines } from "@/components/ui/reveal";

export function CompanySection() {
  const t = useTranslations("About");

  const facts = [
    { label: t("legalNameLabel"), value: COMPANY.legalName },
    { label: t("tinLabel"), value: COMPANY.tin },
    { label: t("addressLabel"), value: COMPANY.legalAddress },
    { label: t("phoneLabel"), value: COMPANY.phoneDisplay, href: COMPANY.phoneHref },
    { label: t("emailLabel"), value: COMPANY.email, href: COMPANY.emailHref },
  ];

  return (
    <section id="company" data-tone="light" className="bg-paper py-28 text-ink sm:py-40">
      <div className="shell">
        <div className="grid gap-6 md:grid-cols-12">
          <p className="label text-stone-dark md:col-span-3">04 — {t("kicker")}</p>
          <div className="md:col-span-9">
            <SplitLines
              lines={[t("title")]}
              className="display max-w-[18ch] text-[clamp(2.25rem,5vw,4.5rem)]"
            />
            <div className="mt-8 grid gap-6 text-base leading-relaxed text-stone-dark sm:grid-cols-2">
              <p>{t("p1")}</p>
              <p>{t("p2")}</p>
            </div>
          </div>
        </div>

        <dl className="mt-20 grid grid-cols-2 border-t border-[var(--line-light)] md:grid-cols-4">
          {COMPANY_METRICS.map((metric, index) => (
            <Reveal
              key={metric.id}
              delayMs={index * 80}
              className="flex flex-col-reverse justify-between gap-6 border-b border-[var(--line-light)] py-8 pr-4 md:border-b-0 md:border-r md:pl-6 md:first:pl-0 md:last:border-r-0"
            >
              <dt className="text-sm text-stone-dark">{t(`metrics.${metric.id}`)}</dt>
              <dd className="font-serif text-7xl leading-none tracking-[-0.03em] sm:text-8xl">
                {metric.value}
                <span className="text-lapis">{metric.suffix}</span>
              </dd>
            </Reveal>
          ))}
        </dl>

        <dl className="mt-16 grid gap-x-10 gap-y-6 border-t border-[var(--line-light)] pt-10 text-sm sm:grid-cols-2 lg:grid-cols-5">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="label text-stone">{fact.label}</dt>
              <dd className="mt-2 leading-relaxed">
                {fact.href ? (
                  <a href={fact.href} className="link-draw">
                    {fact.value}
                  </a>
                ) : (
                  fact.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
