import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LegalDocumentLayout } from "@/components/legal/legal-document-layout";

interface PrivacyPageProps {
  params: Promise<{ locale: string }>;
}

interface LegalSection {
  heading: string;
  body: string;
}

export async function generateMetadata({
  params,
}: PrivacyPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("privacyTitle"),
    description: t("privacyDescription"),
  };
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("LegalPages");
  const sections = t.raw("privacy.sections") as LegalSection[];

  return (
    <LegalDocumentLayout
      badge={t("privacy.badge")}
      title={t("privacy.title")}
      sections={sections}
    />
  );
}
