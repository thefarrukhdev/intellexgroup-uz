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
    <section data-tone="light" className="bg-paper pb-16 pt-28 text-ink sm:pb-24 sm:pt-36">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-dark hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("backHome")}</span>
        </Link>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-lapis">
            {badge}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-xs text-stone">{t("lastUpdated")}</p>
        </div>

        <div className="mt-10 divide-y divide-ink/10 border-t border-ink/10">
          {sections.map((section) => (
            <article key={section.heading} className="py-6">
              <h2 className="text-base font-semibold text-ink sm:text-lg">
                {section.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-dark sm:text-base">
                {section.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
