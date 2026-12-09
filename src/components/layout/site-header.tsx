"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Globe, Menu, X } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { IntellexLogo } from "@/components/brand/intellex-logo";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { GlideSelect, type GlideSelectOption } from "@/components/ui/glide-select";

const NAV_ITEMS = [
  { key: "products", href: "/#products" },
  { key: "services", href: "/#services" },
  { key: "about", href: "/#about" },
] as const;

const LOCALE_LABELS: Record<AppLocale, string> = {
  uz: "O'zbekcha",
  ru: "Русский",
  en: "English",
};

const LOCALE_OPTIONS: readonly GlideSelectOption<AppLocale>[] = routing.locales.map((loc) => ({
  value: loc,
  label: LOCALE_LABELS[loc],
  tag: loc.toUpperCase(),
}));

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const { openModal } = useContactModal();

  const [mobileOpen, setMobileOpen] = useState(false);

  const switchLocale = (nextLocale: AppLocale) => {
    setMobileOpen(false);
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#eaeaea] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          aria-label="INTELLEX Group"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#065bf8]"
        >
          <IntellexLogo size="sm" tone="dark" />
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <nav aria-label="Primary navigation" className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className="text-sm font-medium text-[#555555] transition-colors hover:text-[#111111]"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <span className="h-4 w-px bg-[#eaeaea]" aria-hidden="true" />

          {/* Animated ReactBits GlideSelect Language Dropdown */}
          <GlideSelect
            options={LOCALE_OPTIONS}
            value={locale}
            onChange={switchLocale}
            ariaLabel={t("language")}
            triggerLabel={locale.toUpperCase()}
            prefixIcon={<Globe className="h-3.5 w-3.5 text-[#555555]" aria-hidden="true" />}
            align="right"
            menuWidth={184}
          />

          <button
            type="button"
            onClick={() => openModal("web")}
            className="cursor-pointer rounded-lg bg-[#111111] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#065bf8]"
          >
            {t("contact")}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? t("menuClose") : t("menuOpen")}
          aria-expanded={mobileOpen}
          className="cursor-pointer flex h-9 w-9 items-center justify-center text-[#111111] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#eaeaea] bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col divide-y divide-[#eaeaea]">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-medium text-[#111111]"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex items-center justify-between gap-3 pt-2">
            <GlideSelect
              options={LOCALE_OPTIONS}
              value={locale}
              onChange={switchLocale}
              ariaLabel={t("language")}
              prefixIcon={<Globe className="h-3.5 w-3.5 text-[#555555]" aria-hidden="true" />}
              align="left"
              placement="auto"
              menuWidth={184}
            />

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openModal("web");
              }}
              className="cursor-pointer rounded-lg bg-[#111111] px-4 py-2 text-sm font-medium text-white"
            >
              {t("contact")}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
