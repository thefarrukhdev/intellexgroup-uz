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
    <section className="bg-white py-16 text-[#111111] sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#555555] hover:text-[#111111]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("backHome")}</span>
        </Link>

        <div className="mt-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#065bf8]">
            {t("faq.badge")}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            {t("faq.title")}
          </h1>
          <p className="mt-2 text-base text-[#555555]">{t("faq.subtitle")}</p>
        </div>

        <div className="mt-10 divide-y divide-[#eaeaea] border-y border-[#eaeaea]">
          {items.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-[#111111]">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#888888] transition-transform duration-200 group-open:rotate-180 group-open:text-[#111111]" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-[#555555]">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
