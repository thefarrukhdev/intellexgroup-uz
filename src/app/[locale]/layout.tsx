import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, JetBrains_Mono, Onest } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { COMPANY, SITE_URL } from "@/config/company";
import { ContactModalProvider } from "@/components/providers/contact-modal-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ContactModal } from "@/components/contact/contact-modal";
import { SmoothScroll } from "@/components/motion/smooth-scroll";

const fontSans = Onest({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-onest",
  display: "swap",
});

const fontSerif = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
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
  const nav = await getTranslations("Navigation");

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
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${fontSans.variable} ${fontSerif.variable} ${fontMono.variable}`}
    >
      <head>
        {/* Enables reveal animations only when JS runs; content stays visible without it. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-paper text-ink">
        <NextIntlClientProvider messages={messages}>
          <ContactModalProvider>
            <a
              href="#main"
              className="sr-only z-[200] rounded-full bg-paper px-4 py-2 text-sm text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
            >
              {nav("skip")}
            </a>
            <SmoothScroll />
            <SiteHeader />
            <main id="main" className="flex-1">
              {children}
            </main>
            <SiteFooter />
            <ContactModal />
          </ContactModalProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
