import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/config/company";

export function SiteFooter() {
  const t = useTranslations("Footer");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#09090b] text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs sm:flex-row sm:items-center sm:px-6">
        <p>
          © {currentYear} {COMPANY.legalShort} · {t("tinLabel")}: {COMPANY.tin}. {t("rights")}
        </p>

        <div className="flex flex-wrap items-center gap-5">
          <Link href="/faq" className="transition-colors hover:text-white">
            {t("faq")}
          </Link>
          <Link href="/terms" className="transition-colors hover:text-white">
            {t("terms")}
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-white">
            {t("privacy")}
          </Link>
          <a
            href={COMPANY.socials.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            Telegram
          </a>
          <a
            href={COMPANY.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            Instagram
          </a>
        </div>
      </div>
    </footer>
  );
}
