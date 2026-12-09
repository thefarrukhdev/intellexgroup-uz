"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { IntellexLogo } from "@/components/brand/intellex-logo";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { key: "products", href: "/#products" },
  { key: "services", href: "/#services" },
  { key: "about", href: "/#about" },
] as const;

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const { openModal } = useContactModal();

  const [mobileOpen, setMobileOpen] = useState(false);

  const switchLocale = (nextLocale: AppLocale) => {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
    setMobileOpen(false);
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

        <div className="hidden md:flex items-center gap-7">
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

          <div role="group" aria-label={t("language")} className="flex items-center gap-2">
            {routing.locales.map((loc) => {
              const active = loc === locale;
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => switchLocale(loc)}
                  aria-pressed={active}
                  className={cn(
                    "cursor-pointer text-xs font-semibold uppercase transition-colors",
                    active ? "text-[#111111]" : "text-[#999999] hover:text-[#555555]"
                  )}
                >
                  {loc}
                </button>
              );
            })}
          </div>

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

          <div className="mt-4 flex items-center justify-between pt-2">
            <div className="flex items-center gap-3">
              {routing.locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => switchLocale(loc)}
                  className={cn(
                    "cursor-pointer text-xs font-semibold uppercase",
                    loc === locale ? "text-[#111111]" : "text-[#999999]"
                  )}
                >
                  {loc}
                </button>
              ))}
            </div>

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
