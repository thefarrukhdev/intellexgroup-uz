import type { Metadata } from "next";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { resolveLocale, setPageLocale, type LocalePageProps } from "@/i18n/page-props";
import { COMPANY, SITE_URL } from "@/config/site";
import { fontVariables } from "@/app/fonts";
import { ContactModal } from "@/features/contact/components/contact-modal";
import { ContactModalProvider } from "@/features/contact/components/contact-modal-provider";
import { SiteFooter } from "@/layout/site-footer";
import { SiteHeader } from "@/layout/site-header/site-header";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { JsonLd } from "@/components/seo/json-ld";
import { TEAM } from "@/content/team";
import { pageMetadata } from "@/lib/seo";
import { siteJsonLd } from "@/lib/structured-data";

type LocaleLayoutProps = LocalePageProps & { children: ReactNode };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocalePageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const title = t("title");

  // Home-page values; every other page overrides alternates/openGraph via pageMetadata.
  return {
    ...pageMetadata({ locale, path: "", title, description: t("description") }),
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${COMPANY.brandName}` },
    // Square raster icons for search results; browsers that can prefer the SVG.
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/images/logo-mark.svg", type: "image/svg+xml" },
        { url: "/images/icon-512.png", type: "image/png", sizes: "512x512" },
      ],
      apple: "/images/apple-icon.png",
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale = await setPageLocale(params);

  const nav = await getTranslations("Navigation");
  const meta = await getTranslations("Metadata");

  return (
    <html lang={locale} className={fontVariables}>
      <head>
        <JsonLd data={siteJsonLd({ locale, description: meta("description"), team: TEAM })} />
      </head>
      <body className="flex min-h-screen flex-col bg-paper text-ink">
        <NextIntlClientProvider>
          <ContactModalProvider>
            <a
              href="#main"
              className="sr-only z-[200] rounded-full bg-paper px-4 py-2 text-sm text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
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
