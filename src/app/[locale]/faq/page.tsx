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
            {t("faq.badge")}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0d0f14] sm:text-5xl">
            {t("faq.title")}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#4a5160]">
            {t("faq.subtitle")}
          </p>
        </div>

        <div className="mt-10 divide-y divide-[#0d0f14]/10 overflow-hidden rounded-xl border border-[#0d0f14]/10 bg-white">
          {items.map((item) => (
            <details key={item.q} className="group p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0d0f14] sm:text-lg">
                <span>{item.q}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-[#6f7685] transition-transform duration-300 group-open:rotate-180 group-open:text-[#065bf8]" />
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-[#4a5160] sm:text-base">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
