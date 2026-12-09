import { useTranslations } from "next-intl";
import { COMPANY } from "@/config/company";
import { Reveal } from "@/components/ui/reveal";

export function AboutSection() {
  const t = useTranslations("About");

  const rows = [
    { label: t("legalNameLabel"), value: COMPANY.legalShort },
    { label: t("tinLabel"), value: COMPANY.tin },
    { label: t("addressLabel"), value: COMPANY.legalAddress },
    { label: t("phoneLabel"), value: COMPANY.phoneDisplay, href: COMPANY.phoneHref },
    { label: t("emailLabel"), value: COMPANY.email, href: COMPANY.emailHref },
  ] as const;

  return (
    <section
      id="about"
      className="scroll-mt-20 border-t border-[#eaeaea] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#111111] sm:text-3xl">
              {t("title")}
            </h2>

            <div className="mt-4 space-y-4 text-base leading-relaxed text-[#555555]">
              <p>{t("p1")}</p>
              <p>{t("p2")}</p>
            </div>
          </Reveal>

          <Reveal delayMs={60} className="lg:col-span-6">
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
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
