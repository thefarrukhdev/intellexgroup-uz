import { useTranslations } from "next-intl";
import { COMPANY, COMPANY_METRICS } from "@/config/company";
import { Reveal } from "@/components/ui/reveal";
import { CopyChip } from "@/components/ui/copy-chip";
import { CountUp } from "@/components/ui/count-up";
import { ParallaxLayer } from "@/components/ui/parallax";
import { SectionHeader } from "@/components/ui/section-header";

export function AboutSection() {
  const t = useTranslations("About");

  const rows = [
    { label: t("legalNameLabel"), value: COMPANY.legalShort },
    { label: t("tinLabel"), value: COMPANY.tin, copyable: true },
    { label: t("addressLabel"), value: COMPANY.legalAddress },
    { label: t("phoneLabel"), value: COMPANY.phoneDisplay, href: COMPANY.phoneHref },
    { label: t("emailLabel"), value: COMPANY.email, href: COMPANY.emailHref },
  ] as const;

  return (
    <section
      id="about"
      className="scroll-mt-20 bg-transparent py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ParallaxLayer speedY={-12} scaleRange={[0.985, 1]}>
          <Reveal>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#eaeaea] bg-[#eaeaea] sm:grid-cols-4">
              {COMPANY_METRICS.map((metric) => (
                <div key={metric.id} className="bg-white p-6">
                  <p className="text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
                    <CountUp to={metric.value} suffix={metric.suffix} />
                  </p>
                  <p className="mt-1.5 text-xs leading-snug text-[#555555]">
                    {t(`metrics.${metric.id}`)}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </ParallaxLayer>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ParallaxLayer speedY={10}>
              <SectionHeader kicker={t("kicker")} title={t("title")} />

              <Reveal className="mt-4 space-y-4 text-base leading-relaxed text-[#555555]">
                <p>{t("p1")}</p>
                <p>{t("p2")}</p>
              </Reveal>
            </ParallaxLayer>
          </div>

          <div className="lg:col-span-6">
            <ParallaxLayer speedY={-10}>
              <Reveal delayMs={60}>
                <dl className="divide-y divide-[#eaeaea] border-t border-[#eaeaea]">
                  {rows.map((row) => (
                    <div
                      key={row.label}
                      className="grid gap-1 py-3.5 text-sm sm:grid-cols-3 sm:gap-4"
                    >
                      <dt className="text-[#888888]">{row.label}</dt>
                      <dd className="font-medium text-[#111111] sm:col-span-2">
                        {"href" in row && row.href ? (
                          <a href={row.href} className="hover:text-[#065bf8]">
                            {row.value}
                          </a>
                        ) : "copyable" in row && row.copyable ? (
                          <CopyChip
                            value={row.value}
                            ariaLabel={`${row.label}: ${row.value}`}
                          />
                        ) : (
                          row.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </ParallaxLayer>
          </div>
        </div>
      </div>
    </section>
  );
}
