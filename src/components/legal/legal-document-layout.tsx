import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

interface LegalSection {
  heading: string;
  body: string;
}

interface LegalDocumentLayoutProps {
  badge: string;
  title: string;
  sections: LegalSection[];
}

export function LegalDocumentLayout({
  badge,
  title,
  sections,
}: LegalDocumentLayoutProps) {
  const t = useTranslations("LegalPages");

  return (
    <section className="bg-[var(--bg)] py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#065bf8] hover:text-[#0047d4] dark:text-[#60a5fa]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("backHome")}</span>
        </Link>

        <div className="mt-8">
          <span className="inline-flex items-center rounded-full border border-[#065bf8]/20 bg-[var(--brand-soft)] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#065bf8] dark:text-[#60a5fa]">
            {badge}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-2 text-xs font-medium text-[var(--text-subtle)]">
            {t("lastUpdated")}
          </p>
        </div>

        <div className="mt-10 space-y-6">
          {sections.map((section) => (
            <article
              key={section.heading}
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 sm:p-8"
            >
              <h2 className="text-lg font-bold text-[var(--text)] sm:text-xl">
                {section.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                {section.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
