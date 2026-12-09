"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { IntellexLogo } from "@/components/brand/intellex-logo";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { key: "products", href: "/#products" },
  { key: "services", href: "/#services" },
  { key: "process", href: "/#process" },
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
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#08090c]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="INTELLEX Group"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3b82f6]"
        >
          <IntellexLogo size="sm" tone="light" />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-8"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <div
            role="group"
            aria-label={t("language")}
            className="flex items-center divide-x divide-white/15 overflow-hidden rounded-md border border-white/15"
          >
            {routing.locales.map((loc) => {
              const active = loc === locale;
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => switchLocale(loc)}
                  aria-pressed={active}
                  className={cn(
                    "font-mono-tech cursor-pointer px-2.5 py-1.5 text-[11px] font-semibold uppercase transition-colors",
                    active
                      ? "bg-white text-[#08090c]"
                      : "bg-transparent text-slate-400 hover:text-white"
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
            className="btn-tactile cursor-pointer inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#065bf8] px-4 text-sm font-semibold text-white hover:bg-[#0047d4]"
          >
            <span>{t("contact")}</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? t("menuClose") : t("menuOpen")}
          aria-expanded={mobileOpen}
          className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#08090c] px-4 pb-5 pt-3 lg:hidden">
          <nav className="flex flex-col divide-y divide-white/10">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-medium text-slate-200"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex items-center justify-between pt-2">
            <div className="flex items-center divide-x divide-white/15 overflow-hidden rounded-md border border-white/15">
              {routing.locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => switchLocale(loc)}
                  className={cn(
                    "font-mono-tech cursor-pointer px-3 py-1.5 text-xs font-semibold uppercase",
                    loc === locale
                      ? "bg-white text-[#08090c]"
                      : "text-slate-400"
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
              className="btn-tactile cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-[#065bf8] px-4 py-2 text-sm font-semibold text-white"
            >
              <span>{t("contact")}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
