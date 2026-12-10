import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { HOME_SECTIONS } from "@/config/navigation";
import { COMPANY } from "@/config/site";
import { VENTURES } from "@/content/ventures";
import { BackToTop } from "@/layout/back-to-top";
import { LocaleSwitcher } from "@/layout/locale-switcher";
import { ExternalLink } from "@/components/ui/external-link";
import { Section } from "@/components/ui/section";

const LEGAL_PAGES = ["faq", "terms", "privacy"] as const;

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="label text-stone">{title}</p>
      <ul className="mt-4 space-y-2 text-sm">{children}</ul>
    </div>
  );
}

export function SiteFooter() {
  const t = useTranslations("Footer");
  const work = useTranslations("Work");
  const nav = useTranslations("Navigation");
  const year = new Date().getFullYear();

  return (
    <Section as="footer" tone="dark" className="relative overflow-hidden">
      <div className="shell grid gap-12 border-t border-[var(--line-dark)] py-16 sm:grid-cols-2 lg:grid-cols-12">
        <p className="max-w-xs text-sm leading-relaxed text-paper/60 sm:col-span-2 lg:col-span-3">
          {t("tagline")}
        </p>

        <div className="lg:col-span-2">
          <FooterColumn title={t("navigate")}>
            {HOME_SECTIONS.map((section) => (
              <li key={section}>
                <Link href={`/#${section}`} className="link-draw">
                  {nav(section)}
                </Link>
              </li>
            ))}
          </FooterColumn>
        </div>

        <div className="lg:col-span-2">
          <FooterColumn title={t("work")}>
            {VENTURES.map((venture) => (
              <li key={venture.id}>
                <Link href={`/work/${venture.id}`} className="link-draw">
                  {venture.name}
                </Link>
                <span className="mt-0.5 block text-xs text-paper/50">
                  {work(`items.${venture.id}.category`)}
                </span>
              </li>
            ))}
          </FooterColumn>
        </div>

        <div className="lg:col-span-3">
          <FooterColumn title={t("contact")}>
            <li>
              <a href={COMPANY.email.href} className="link-draw">
                {COMPANY.email.display}
              </a>
            </li>
            <li>
              <ExternalLink href={COMPANY.telegram.href} arrow>
                Telegram
              </ExternalLink>
            </li>
            <li>
              <ExternalLink href={COMPANY.instagram.href} arrow>
                Instagram
              </ExternalLink>
            </li>
          </FooterColumn>
        </div>

        <div className="space-y-8 lg:col-span-2">
          <FooterColumn title={t("legal")}>
            {LEGAL_PAGES.map((page) => (
              <li key={page}>
                <Link href={`/${page}`} className="link-draw">
                  {t(page)}
                </Link>
              </li>
            ))}
          </FooterColumn>
          <div>
            <p className="label text-stone">{t("language")}</p>
            <LocaleSwitcher display="name" className="mt-4 text-sm" />
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="shell select-none">
        <p
          aria-hidden="true"
          className="translate-y-[0.18em] text-center text-[clamp(4rem,17.5vw,17rem)] display leading-none font-semibold tracking-[-0.06em] whitespace-nowrap text-paper/[0.06]"
        >
          {COMPANY.brandName}
        </p>
      </div>

      <div className="relative shell flex flex-col gap-3 border-t border-[var(--line-dark)] py-6 font-mono text-[0.6875rem] text-paper/60 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {COMPANY.legalShort} · {t("tinLabel")} {COMPANY.tin} · {t("location")}
        </p>
        <BackToTop label={t("backToTop")} />
      </div>
    </Section>
  );
}
