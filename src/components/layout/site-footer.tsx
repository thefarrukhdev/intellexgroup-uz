import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { COMPANY } from "@/config/company";
import { BackToTop } from "@/components/layout/back-to-top";

const LOCALE_NAMES = { uz: "O'zbekcha", ru: "Русский", en: "English" } as const;

export function SiteFooter() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Navigation");
  const locale = useLocale();
  const year = new Date().getFullYear();

  const sections = [
    { href: "/#work", label: nav("work") },
    { href: "/#services", label: nav("services") },
    { href: "/#process", label: nav("process") },
    { href: "/#company", label: nav("company") },
  ] as const;

  return (
    <footer data-tone="dark" className="relative overflow-hidden bg-ink text-paper">
      <div className="shell grid gap-12 border-t border-[var(--line-dark)] py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="max-w-xs text-sm leading-relaxed text-paper/60">{t("tagline")}</p>
        </div>

        <div className="md:col-span-2">
          <p className="label text-stone">{t("navigate")}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {sections.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-draw">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="label text-stone">{t("contact")}</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a href={COMPANY.phoneHref} className="link-draw">
                {COMPANY.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={COMPANY.emailHref} className="link-draw">
                {COMPANY.email}
              </a>
            </li>
            <li>
              <a href={COMPANY.socials.telegram} target="_blank" rel="noopener noreferrer" className="link-draw">
                Telegram
              </a>
              <span className="mx-2 text-paper/30">/</span>
              <a href={COMPANY.socials.instagram} target="_blank" rel="noopener noreferrer" className="link-draw">
                Instagram
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="label text-stone">{t("legal")}</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/faq" className="link-draw">
                {t("faq")}
              </Link>
            </li>
            <li>
              <Link href="/terms" className="link-draw">
                {t("terms")}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="link-draw">
                {t("privacy")}
              </Link>
            </li>
          </ul>
          <p className="label mt-8 text-stone">{t("language")}</p>
          <ul className="mt-4 flex gap-4 text-sm">
            {routing.locales.map((loc) => (
              <li key={loc}>
                <Link
                  href="/"
                  locale={loc}
                  aria-current={loc === locale ? "true" : undefined}
                  className={loc === locale ? "text-paper" : "text-paper/45 hover:text-paper"}
                >
                  {LOCALE_NAMES[loc]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="shell select-none" aria-hidden="true">
        <p className="display translate-y-[0.18em] whitespace-nowrap text-center text-[clamp(4rem,17.5vw,17rem)] font-semibold leading-none tracking-[-0.06em] text-paper/[0.06]">
          INTELLEX
        </p>
      </div>

      <div className="shell relative flex flex-col gap-3 border-t border-[var(--line-dark)] py-6 font-mono text-[0.6875rem] text-paper/45 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {year} {COMPANY.legalShort} · {t("tinLabel")} {COMPANY.tin}
        </p>
        <BackToTop label={t("backToTop")} />
      </div>
    </footer>
  );
}
