import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Manrope } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { COMPANY, SITE_URL } from "@/config/company";
import { ContactModalProvider } from "@/components/providers/contact-modal-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ContactModal } from "@/components/contact/contact-modal";
import { ScrollProgress } from "@/components/ui/scroll-progress";

const fontSans = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Omit<LocaleLayoutProps, "children">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const canonical = `${SITE_URL}/${locale}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("title"),
      template: `%s · ${COMPANY.brandName}`,
    },
    description: t("description"),
    icons: {
      icon: "/images/favicon-logo.png",
      apple: "/images/favicon-logo.png",
    },
    alternates: {
      canonical,
      languages: {
        uz: `${SITE_URL}/uz`,
        ru: `${SITE_URL}/ru`,
        en: `${SITE_URL}/en`,
        "x-default": `${SITE_URL}/uz`,
      },
    },
    openGraph: {
      type: "website",
      url: canonical,
      title: t("title"),
      description: t("description"),
      siteName: `${COMPANY.brandName} ${COMPANY.brandSub}`,
      locale,
      images: [
        {
          url: "/images/logo-intellex.png",
          width: 500,
          height: 500,
          alt: "INTELLEX Group",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: COMPANY.legalShort,
    legalName: COMPANY.legalName,
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo-intellex.png`,
    email: COMPANY.email,
    telephone: COMPANY.phoneDisplay,
    address: {
      "@type": "PostalAddress",
      streetAddress: COMPANY.legalAddress,
      addressLocality: "Samarkand",
      addressCountry: "UZ",
    },
    sameAs: [COMPANY.socials.telegram, COMPANY.socials.instagram],
  };

  return (
    <html lang={locale} className={fontSans.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-white text-[#111111]">
        <NextIntlClientProvider messages={messages}>
          <ContactModalProvider>
            <ScrollProgress />
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <ContactModal />
          </ContactModalProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
