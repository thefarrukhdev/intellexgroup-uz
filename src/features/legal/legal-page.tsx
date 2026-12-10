import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { resolveLocale, setPageLocale, type LocalePageProps } from "@/i18n/page-props";
import { pageMetadata } from "@/lib/seo";
import { LegalDocumentLayout } from "@/features/legal/legal-document-layout";

export type LegalRoute = "faq" | "privacy" | "terms";
type LegalDocument = Exclude<LegalRoute, "faq">;

interface LegalSection {
  heading: string;
  body: string;
}

export const LEGAL_META_KEYS = {
  faq: { title: "faqTitle", description: "faqDescription" },
  privacy: { title: "privacyTitle", description: "privacyDescription" },
  terms: { title: "termsTitle", description: "termsDescription" },
} as const satisfies Record<LegalRoute, { title: string; description: string }>;

/** `generateMetadata` for a legal/help route, with its own canonical and preview. */
export function legalMetadata(route: LegalRoute) {
  return async function generateMetadata({ params }: LocalePageProps): Promise<Metadata> {
    const locale = await resolveLocale(params);
    const t = await getTranslations({ locale, namespace: "Metadata" });
    return pageMetadata({
      locale,
      path: `/${route}`,
      title: t(LEGAL_META_KEYS[route].title),
      description: t(LEGAL_META_KEYS[route].description),
    });
  };
}

/** Page component for a sectioned legal document (privacy, terms). */
export function legalPage(doc: LegalDocument) {
  return async function LegalPage({ params }: LocalePageProps) {
    await setPageLocale(params);
    const t = await getTranslations("LegalPages");
    const sections = t.raw(`${doc}.sections`) as LegalSection[];

    return (
      <LegalDocumentLayout badge={t(`${doc}.badge`)} title={t(`${doc}.title`)}>
        {sections.map((section) => (
          <article key={section.heading} className="py-6">
            <h2 className="text-lg font-medium">{section.heading}</h2>
            <p className="mt-2 leading-relaxed text-stone-dark">{section.body}</p>
          </article>
        ))}
      </LegalDocumentLayout>
    );
  };
}
