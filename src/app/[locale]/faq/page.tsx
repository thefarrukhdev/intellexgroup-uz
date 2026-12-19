import { getTranslations } from "next-intl/server";
import { setPageLocale, type LocalePageProps } from "@/i18n/page-props";
import { LegalDocumentLayout } from "@/features/legal/legal-document-layout";
import { legalMetadata } from "@/features/legal/legal-page";
import { JsonLd } from "@/components/seo/json-ld";
import { faqJsonLd } from "@/lib/structured-data";

interface FaqItem {
  q: string;
  a: string;
}

export const generateMetadata = legalMetadata("faq");

export default async function FaqPage({ params }: LocalePageProps) {
  const locale = await setPageLocale(params);
  const t = await getTranslations("LegalPages");
  const items = t.raw("faq.items") as FaqItem[];

  return (
    <LegalDocumentLayout badge={t("faq.badge")} title={t("faq.title")} subtitle={t("faq.subtitle")}>
      <JsonLd data={faqJsonLd(locale, items)} />
      {items.map((item) => (
        <details key={item.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium">
            <span>{item.q}</span>
            <span
              aria-hidden="true"
              className="font-mono text-stone transition-transform duration-300 group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-stone-dark">{item.a}</p>
        </details>
      ))}
    </LegalDocumentLayout>
  );
}
