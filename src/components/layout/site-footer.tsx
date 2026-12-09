import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/config/company";
import { IntellexLogo } from "@/components/brand/intellex-logo";

export function SiteFooter() {
  const t = useTranslations("Footer");
  const tNav = useTranslations("Navigation");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#08090c] text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" className="inline-block">
              <IntellexLogo size="sm" tone="light" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {t("description")}
            </p>
            <div className="mt-5 flex items-center gap-4 text-xs font-semibold">
              <a
                href={COMPANY.socials.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-200 hover:text-[#60a5fa]"
              >
                Telegram
              </a>
              <span className="text-slate-700">/</span>
              <a
                href={COMPANY.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-200 hover:text-[#60a5fa]"
              >
                Instagram
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-white">
              {t("platform")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white">
                  {tNav("home")}
                </Link>
              </li>
              <li>
                <Link href="/#products" className="hover:text-white">
                  {tNav("products")}
                </Link>
              </li>
              <li>
                <Link href="/#services" className="hover:text-white">
                  {tNav("services")}
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-white">
                  {tNav("about")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-white">
              {t("help")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/faq" className="hover:text-white">
                  {t("faq")}
                </Link>
              </li>
              <li>
                <a
                  href={COMPANY.socials.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  {t("support")}
                </a>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white">
                  {t("terms")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white">
                  {t("privacy")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-white">
              {t("contactTitle")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>{COMPANY.legalAddress}</li>
              <li>
                <a href={COMPANY.phoneHref} className="hover:text-white">
                  {COMPANY.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={COMPANY.emailHref} className="hover:text-white">
                  {COMPANY.email}
                </a>
              </li>
              <li className="font-mono-tech text-xs text-slate-500">
                {COMPANY.legalShort} · {t("tinLabel")}: {COMPANY.tin}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {currentYear} {COMPANY.legalName}. {t("rights")}
          </p>
          <div className="flex items-center gap-6">
            <Link href="/terms" className="hover:text-slate-300">
              {t("terms")}
            </Link>
            <Link href="/privacy" className="hover:text-slate-300">
              {t("privacy")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
