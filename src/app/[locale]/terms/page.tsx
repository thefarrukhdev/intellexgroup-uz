import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalDocumentLayout } from "@/components/legal/legal-document-layout";

interface TermsPageProps {
  params: Promise<{ locale: string }>;
}

interface LegalSection {
  heading: string;
  body: string;
}

export async function generateMetadata({
  params,
}: TermsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("termsTitle"),
    description: t("termsDescription"),
  };
}

export default async function TermsPage({ params }: TermsPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("LegalPages");
  const sections = t.raw("terms.sections") as LegalSection[];

  return (
    <LegalDocumentLayout
      badge={t("terms.badge")}
      title={t("terms.title")}
      sections={sections}
    />
  );
}
