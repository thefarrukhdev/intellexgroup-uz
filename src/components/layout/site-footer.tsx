import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/config/company";

export function SiteFooter() {
  const t = useTranslations("Footer");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#eaeaea] bg-white text-[#888888]">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs sm:flex-row sm:items-center sm:px-6">
        <p>
          © {currentYear} {COMPANY.legalShort} · {t("tinLabel")}: {COMPANY.tin}. {t("rights")}
        </p>

        <div className="flex flex-wrap items-center gap-5">
          <Link href="/faq" className="hover:text-[#111111]">
            {t("faq")}
          </Link>
          <Link href="/terms" className="hover:text-[#111111]">
            {t("terms")}
          </Link>
          <Link href="/privacy" className="hover:text-[#111111]">
            {t("privacy")}
          </Link>
          <a
            href={COMPANY.socials.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#111111]"
          >
            Telegram
          </a>
          <a
            href={COMPANY.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#111111]"
          >
            Instagram
          </a>
        </div>
      </div>
    </footer>
  );
}
