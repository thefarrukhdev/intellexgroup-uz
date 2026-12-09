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
    <section className="bg-[#f6f5f1] py-16 text-[#0d0f14] sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#065bf8] hover:text-[#0047d4]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("backHome")}</span>
        </Link>

        <div className="mt-8">
          <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#065bf8]">
            {badge}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0d0f14] sm:text-5xl">
            {title}
          </h1>
          <p className="font-mono-tech mt-2 text-xs text-[#6f7685]">
            {t("lastUpdated")}
          </p>
        </div>

        <div className="mt-10 space-y-5">
          {sections.map((section) => (
            <article
              key={section.heading}
              className="rounded-xl border border-[#0d0f14]/10 bg-white p-6 sm:p-8"
            >
              <h2 className="text-lg font-bold text-[#0d0f14] sm:text-xl">
                {section.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4a5160] sm:text-base">
                {section.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
