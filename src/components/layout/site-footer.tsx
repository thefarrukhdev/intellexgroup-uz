import { useTranslations } from "next-intl";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/config/company";
import { IntellexLogo } from "@/components/brand/intellex-logo";

export function SiteFooter() {
  const t = useTranslations("Footer");
  const tNav = useTranslations("Navigation");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <Link href="/" className="inline-block">
              <IntellexLogo size="md" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-muted)]">
              {t("description")}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href={COMPANY.socials.telegram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Telegram"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-muted)] transition-colors hover:border-[#065bf8]/40 hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
              >
                <Send className="h-4 w-4" />
              </a>
              <a
                href={COMPANY.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-muted)] transition-colors hover:border-[#065bf8]/40 hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

          {/* Platform Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
              {t("platform")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  {tNav("home")}
                </Link>
              </li>
              <li>
                <Link
                  href="/#products"
                  className="transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  {tNav("products")}
                </Link>
              </li>
              <li>
                <Link
                  href="/#services"
                  className="transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  {tNav("services")}
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  className="transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  {tNav("about")}
                </Link>
              </li>
              <li>
                <Link
                  href="/#partnership"
                  className="transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  {tNav("partnership")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Help */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
              {t("help")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link
                  href="/faq"
                  className="transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  {t("faq")}
                </Link>
              </li>
              <li>
                <a
                  href={COMPANY.socials.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  {t("support")}
                </a>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  {t("terms")}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  {t("privacy")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Legal Registration */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
              {t("contactTitle")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#065bf8] dark:text-[#60a5fa]" />
                <span>{COMPANY.legalAddress}</span>
              </li>
              <li>
                <a
                  href={COMPANY.phoneHref}
                  className="flex items-center gap-2.5 transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#065bf8] dark:text-[#60a5fa]" />
                  <span>{COMPANY.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={COMPANY.emailHref}
                  className="flex items-center gap-2.5 transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#065bf8] dark:text-[#60a5fa]" />
                  <span>{COMPANY.email}</span>
                </a>
              </li>
              <li className="pt-1 text-xs text-[var(--text-subtle)]">
                {COMPANY.legalShort} · {t("tinLabel")}: {COMPANY.tin}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-8 text-xs text-[var(--text-subtle)] sm:flex-row">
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
