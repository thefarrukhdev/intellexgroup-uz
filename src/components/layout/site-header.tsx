"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, ChevronDown, Globe, Menu, X } from "lucide-react";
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

const LOCALE_LABELS: Record<AppLocale, string> = {
  uz: "O'zbekcha",
  ru: "Русский",
  en: "English",
};

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const { openModal } = useContactModal();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!langOpen) return;

    const onPointerDown = (e: PointerEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setLangOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLangOpen(false);
      }
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [langOpen]);

  const switchLocale = (nextLocale: AppLocale) => {
    setLangOpen(false);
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

          {/* Clean Language Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-label={t("language")}
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              className="cursor-pointer inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#eaeaea] bg-white px-2.5 text-xs font-semibold uppercase text-[#111111] transition-colors hover:border-[#cccccc]"
            >
              <Globe className="h-3.5 w-3.5 text-[#555555]" />
              <span>{locale}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 text-[#888888] transition-transform duration-150",
                  langOpen && "rotate-180"
                )}
              />
            </button>

            {langOpen && (
              <div
                role="listbox"
                aria-label={t("language")}
                className="absolute right-0 mt-2 w-40 overflow-hidden rounded-xl border border-[#eaeaea] bg-white p-1 shadow-lg"
              >
                {routing.locales.map((loc) => {
                  const active = loc === locale;
                  return (
                    <button
                      key={loc}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => switchLocale(loc)}
                      className={cn(
                        "cursor-pointer flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors",
                        active
                          ? "bg-[#fafafa] font-semibold text-[#111111]"
                          : "font-medium text-[#555555] hover:bg-[#fafafa] hover:text-[#111111]"
                      )}
                    >
                      <span>{LOCALE_LABELS[loc]}</span>
                      {active ? (
                        <Check className="h-3.5 w-3.5 text-[#065bf8]" />
                      ) : (
                        <span className="text-[10px] uppercase text-[#999999]">
                          {loc}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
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

          <div className="mt-4 flex items-center justify-between gap-3 pt-2">
            <select
              aria-label={t("language")}
              value={locale}
              onChange={(e) => switchLocale(e.target.value as AppLocale)}
              className="rounded-lg border border-[#eaeaea] bg-white px-3 py-2 text-xs font-semibold text-[#111111] outline-none"
            >
              {routing.locales.map((loc) => (
                <option key={loc} value={loc}>
                  {LOCALE_LABELS[loc]}
                </option>
              ))}
            </select>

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
