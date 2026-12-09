import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/config/company";
import { IntellexLogo } from "@/components/brand/intellex-logo";

export function SiteFooter() {
  const t = useTranslations("Footer");
  const tNav = useTranslations("Navigation");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" className="inline-block">
              <IntellexLogo size="sm" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-muted)]">
              {t("description")}
            </p>
            <div className="mt-5 flex items-center gap-4 text-xs font-semibold">
              <a
                href={COMPANY.socials.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text)] hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
              >
                Telegram
              </a>
              <span className="text-[var(--border)]">/</span>
              <a
                href={COMPANY.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text)] hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
              >
                Instagram
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              {t("platform")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-[var(--text)]">
                  {tNav("home")}
                </Link>
              </li>
              <li>
                <Link href="/#products" className="hover:text-[var(--text)]">
                  {tNav("products")}
                </Link>
              </li>
              <li>
                <Link href="/#services" className="hover:text-[var(--text)]">
                  {tNav("services")}
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-[var(--text)]">
                  {tNav("about")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              {t("help")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/faq" className="hover:text-[var(--text)]">
                  {t("faq")}
                </Link>
              </li>
              <li>
                <a
                  href={COMPANY.socials.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--text)]"
                >
                  {t("support")}
                </a>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--text)]">
                  {t("terms")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[var(--text)]">
                  {t("privacy")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              {t("contactTitle")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>{COMPANY.legalAddress}</li>
              <li>
                <a href={COMPANY.phoneHref} className="hover:text-[var(--text)]">
                  {COMPANY.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={COMPANY.emailHref} className="hover:text-[var(--text)]">
                  {COMPANY.email}
                </a>
              </li>
              <li className="font-mono text-xs text-[var(--text-subtle)]">
                {COMPANY.legalShort} · {t("tinLabel")}: {COMPANY.tin}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-subtle)] sm:flex-row">
          <p>
            © {currentYear} {COMPANY.legalName}. {t("rights")}
          </p>
          <div className="flex items-center gap-6">
            <Link href="/terms" className="hover:text-[var(--text)]">
              {t("terms")}
            </Link>
            <Link href="/privacy" className="hover:text-[var(--text)]">
              {t("privacy")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
