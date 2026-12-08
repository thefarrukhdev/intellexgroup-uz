"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Menu, Moon, Sun, X, ArrowUpRight } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { IntellexLogo } from "@/components/brand/intellex-logo";
import { useTheme } from "@/components/providers/theme-provider";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { key: "products", href: "/#products" },
  { key: "services", href: "/#services" },
  { key: "process", href: "/#process" },
  { key: "about", href: "/#about" },
  { key: "partnership", href: "/#partnership" },
] as const;

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { openModal } = useContactModal();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const switchLocale = (nextLocale: AppLocale) => {
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
    setMobileOpen(false);
  };

  const pillSurface = cn(
    "rounded-full border border-[var(--border)] transition-all duration-300",
    scrolled
      ? "bg-[var(--surface-elevated)]/92 backdrop-blur-xl shadow-[0_10px_30px_-14px_rgba(15,23,42,0.22)]"
      : "bg-[var(--surface-elevated)]/85 backdrop-blur-md shadow-xs"
  );

  return (
    <header className="sticky top-0 z-50 w-full px-3 pt-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        {/* Island 1: Brand Pill */}
        <Link
          href="/"
          aria-label="INTELLEX Group"
          className={cn(
            pillSurface,
            "inline-flex h-13 items-center px-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#065bf8]"
          )}
        >
          <IntellexLogo size="sm" />
        </Link>

        {/* Island 2: Navigation Pill (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className={cn(pillSurface, "hidden lg:flex h-13 items-center gap-1 px-2")}
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-[var(--text-muted)] transition-all hover:bg-[var(--surface)] hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        {/* Island 3: Controls Pill (Desktop) */}
        <div
          className={cn(
            pillSurface,
            "hidden lg:flex h-13 items-center gap-2 px-2"
          )}
        >
          <div
            role="group"
            aria-label={t("language")}
            className="flex items-center rounded-full bg-[var(--surface)] p-1"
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
                    "cursor-pointer rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide transition-all",
                    active
                      ? "bg-[#065bf8] text-white shadow-xs"
                      : "text-[var(--text-muted)] hover:text-[var(--text)]"
                  )}
                >
                  {loc}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label={t("toggleTheme")}
            className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--text-muted)] transition-colors hover:text-[#065bf8] dark:hover:text-[#60a5fa]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => openModal("web")}
            className="btn-tactile cursor-pointer inline-flex h-9 items-center gap-1.5 rounded-full bg-[#065bf8] px-4 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(6,91,248,0.55)] hover:bg-[#0047d4]"
          >
            <span>{t("contact")}</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        {/* Mobile Pill Controls */}
        <div className={cn(pillSurface, "flex h-13 items-center gap-1.5 px-2 lg:hidden")}>
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label={t("toggleTheme")}
            className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--text-muted)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t("menuClose") : t("menuOpen")}
            aria-expanded={mobileOpen}
            className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--text)]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Floating Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-7xl rounded-3xl border border-[var(--border)] bg-[var(--surface-elevated)]/95 p-4 shadow-2xl backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl px-4 py-3 text-base font-medium text-[var(--text)] hover:bg-[var(--surface)]"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-4">
            <div className="flex items-center gap-1 rounded-full bg-[var(--surface)] p-1">
              {routing.locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => switchLocale(loc)}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1 text-xs font-bold uppercase",
                    loc === locale
                      ? "bg-[#065bf8] text-white"
                      : "text-[var(--text-muted)]"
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
              className="btn-tactile cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#065bf8] px-5 py-2.5 text-sm font-semibold text-white"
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
