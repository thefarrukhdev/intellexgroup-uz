import { useTranslations } from "next-intl";
import { COMPANY } from "@/config/company";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";

export function AboutSection() {
  const t = useTranslations("About");

  const registrationRows = [
    { label: t("legalNameLabel"), value: COMPANY.legalName },
    { label: t("tinLabel"), value: COMPANY.tin },
    { label: t("addressLabel"), value: COMPANY.legalAddress },
    { label: t("phoneLabel"), value: COMPANY.phoneDisplay, href: COMPANY.phoneHref },
    { label: t("emailLabel"), value: COMPANY.email, href: COMPANY.emailHref },
  ] as const;

  return (
    <section
      id="about"
      className="scroll-mt-20 bg-[#f6f5f1] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <SectionHeading indexLabel={t("indexLabel")} title={t("title")} />

            <div className="mt-6 space-y-4 text-base leading-relaxed text-[#4a5160]">
              <p>{t("p1")}</p>
              <p>{t("p2")}</p>
            </div>
          </Reveal>

          <Reveal delayMs={80} className="lg:col-span-6">
            <div className="rounded-2xl border border-[#0d0f14]/10 bg-white p-6 sm:p-8">
              <h3 className="font-mono-tech border-b border-[#0d0f14]/10 pb-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#6f7685]">
                {t("legalTitle")}
              </h3>

              <dl className="divide-y divide-[#0d0f14]/10">
                {registrationRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid gap-1 py-3.5 text-sm sm:grid-cols-3 sm:gap-4"
                  >
                    <dt className="text-[#6f7685]">{row.label}</dt>
                    <dd className="font-medium text-[#0d0f14] sm:col-span-2">
                      {"href" in row && row.href ? (
                        <a href={row.href} className="hover:text-[#065bf8]">
                          {row.value}
                        </a>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
