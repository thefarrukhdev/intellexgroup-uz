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
import { organizationJsonLd, pageMetadata, serializeJsonLd } from "@/lib/seo";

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
    icons: {
      icon: [
        { url: "/images/logo-mark.svg", type: "image/svg+xml" },
        { url: "/images/favicon-logo.png", type: "image/png" },
      ],
      apple: "/images/favicon-logo.png",
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale = await setPageLocale(params);

  const nav = await getTranslations("Navigation");

  return (
    <html lang={locale} className={fontVariables}>
      <head>
        {/* Browser extensions inject <script> tags into <head> before hydration, and React
            can pair them with this tag and report a false mismatch. The JSON-LD is static
            and server-rendered, so silencing the warning on this one element is safe. */}
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd()) }}
        />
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
