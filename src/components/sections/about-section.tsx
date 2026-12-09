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
      className="scroll-mt-20 border-b border-[var(--border)] bg-[var(--bg)] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <SectionHeading indexLabel={t("indexLabel")} title={t("title")} />

            <div className="mt-6 space-y-4 text-base leading-relaxed text-[var(--text-muted)]">
              <p>{t("p1")}</p>
              <p>{t("p2")}</p>
            </div>
          </Reveal>

          <Reveal delayMs={80} className="lg:col-span-6">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
              <h3 className="border-b border-[var(--border)] pb-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-subtle)]">
                {t("legalTitle")}
              </h3>

              <dl className="divide-y divide-[var(--border)]">
                {registrationRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid gap-1 py-3.5 text-sm sm:grid-cols-3 sm:gap-4"
                  >
                    <dt className="text-[var(--text-subtle)]">{row.label}</dt>
                    <dd className="font-medium text-[var(--text)] sm:col-span-2">
                      {"href" in row && row.href ? (
                        <a
                          href={row.href}
                          className="hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                        >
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
