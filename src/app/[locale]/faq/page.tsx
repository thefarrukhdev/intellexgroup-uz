import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { Link } from "@/i18n/navigation";

interface FaqPageProps {
  params: Promise<{ locale: string }>;
}

interface FaqItem {
  q: string;
  a: string;
}

export async function generateMetadata({
  params,
}: FaqPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("faqTitle"),
    description: t("faqDescription"),
  };
}

export default async function FaqPage({ params }: FaqPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("LegalPages");
  const items = t.raw("faq.items") as FaqItem[];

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
            {t("faq.badge")}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl">
            {t("faq.title")}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-muted)]">
            {t("faq.subtitle")}
          </p>
        </div>

        <div className="mt-10 space-y-4">
          {items.map((item) => (
            <details
              key={item.q}
              className="group rounded-3xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 transition-colors open:border-[#065bf8]/40"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[var(--text)] sm:text-lg">
                <span>{item.q}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-[var(--text-subtle)] transition-transform duration-300 group-open:rotate-180 group-open:text-[#065bf8]" />
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
