"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ElementType,
} from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Briefcase,
  ChevronRight,
  Globe,
  Info,
  Layers,
  Menu,
  Workflow,
  X,
} from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { IntellexLogo } from "@/components/brand/intellex-logo";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { GlideSelect, type GlideSelectOption } from "@/components/ui/glide-select";
import { cn } from "@/lib/utils";

interface NavItem {
  key: "products" | "services" | "process" | "about";
  sectionId: string;
  icon: ElementType;
}

const NAV_ITEMS: readonly NavItem[] = [
  { key: "products", sectionId: "products", icon: Layers },
  { key: "services", sectionId: "services", icon: Briefcase },
  { key: "process", sectionId: "process", icon: Workflow },
  { key: "about", sectionId: "about", icon: Info },
];

const LOCALE_LABELS: Record<AppLocale, string> = {
  uz: "O'zbekcha",
  ru: "Русский",
  en: "English",
};

const LOCALE_OPTIONS: readonly GlideSelectOption<AppLocale>[] = routing.locales.map(
  (loc) => ({
    value: loc,
    label: LOCALE_LABELS[loc],
    tag: loc.toUpperCase(),
  }),
);

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const { openModal } = useContactModal();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const navPillRef = useRef<HTMLDivElement>(null);
  const isHomePage = pathname === "/";

  // RAF-gated scroll listener for floating pill state + active section spy
  useEffect(() => {
    let ticking = false;

    const syncScroll = () => {
      setIsScrolled(window.scrollY > 20);

      if (pathname === "/") {
        let current: string | null = null;
        for (const item of NAV_ITEMS) {
          const el = document.getElementById(item.sectionId);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= 240 && rect.bottom >= 160) {
            current = item.sectionId;
            break;
          }
        }
        setActiveSection(current);
      } else {
        setActiveSection(null);
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(syncScroll);
        ticking = true;
      }
    };

    syncScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // Body scroll lock & Escape handler while mobile menu is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const moveHoverPill = (target: HTMLElement) => {
    const pill = navPillRef.current;
    if (!pill) return;
    pill.style.opacity = "1";
    pill.style.width = `${target.offsetWidth}px`;
    pill.style.transform = `translate3d(${target.offsetLeft}px, 0, 0)`;
  };

  const hideHoverPill = () => {
    const pill = navPillRef.current;
    if (!pill) return;
    pill.style.opacity = "0";
  };

  const navigateToSection = useCallback(
    (sectionId: string) => {
      const wasMobileOpen = mobileOpen;
      setMobileOpen(false);

      if (!isHomePage) {
        router.push(`/#${sectionId}`);
        return;
      }

      const scroll = () => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      };

      if (wasMobileOpen) {
        window.setTimeout(scroll, 180);
      } else {
        scroll();
      }
    },
    [isHomePage, mobileOpen, router],
  );

  const switchLocale = (nextLocale: AppLocale) => {
    setMobileOpen(false);
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  };

  const showSolidPill = isScrolled || mobileOpen;

  return (
    <>
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/45 transition-opacity md:hidden"
        />
      )}

      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-2.5 pt-2.5 sm:px-4">
        <header
          className={cn(
            "pointer-events-auto w-full max-w-6xl border transition-[border-radius,background-color,border-color,box-shadow,padding] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            showSolidPill
              ? cn(
                  "border-[#eaeaea] bg-white/95 shadow-[0_14px_34px_-12px_rgba(17,17,17,0.14)] backdrop-blur-xl",
                  mobileOpen
                    ? "rounded-3xl px-4 py-2.5"
                    : "rounded-full px-4 py-2 sm:px-5",
                )
              : "rounded-full border-transparent bg-transparent px-3 py-2.5 shadow-none sm:px-5",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              aria-label="INTELLEX Group"
              onClick={() => setMobileOpen(false)}
              className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#065bf8]"
            >
              <IntellexLogo size="sm" tone="dark" />
            </Link>

            <nav
              aria-label="Primary navigation"
              onMouseLeave={hideHoverPill}
              className="relative hidden items-center gap-0.5 md:flex"
            >
              <div
                ref={navPillRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 h-full rounded-full bg-[#065bf8]/8 opacity-0 transition-[transform,width,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />

              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.sectionId;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onMouseEnter={(e) => moveHoverPill(e.currentTarget)}
                    onFocus={(e) => moveHoverPill(e.currentTarget)}
                    onBlur={hideHoverPill}
                    onClick={() => navigateToSection(item.sectionId)}
                    className={cn(
                      "relative z-[1] cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors",
                      isActive
                        ? "text-[#065bf8]"
                        : "text-[#3f3f46] hover:text-[#111111]",
                    )}
                  >
                    {t(item.key)}
                  </button>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden items-center gap-2 md:flex">
                <GlideSelect
                  options={LOCALE_OPTIONS}
                  value={locale}
                  onChange={switchLocale}
                  ariaLabel={t("language")}
                  triggerLabel={locale.toUpperCase()}
                  prefixIcon={
                    <Globe
                      className="h-3.5 w-3.5 text-[#555555]"
                      aria-hidden="true"
                    />
                  }
                  align="right"
                  menuWidth={184}
                  triggerClassName="!rounded-full !h-9"
                />

                <button
                  type="button"
                  onClick={() => openModal("web")}
                  className="cursor-pointer rounded-full bg-[#111111] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#065bf8] active:scale-[0.97]"
                >
                  {t("contact")}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? t("menuClose") : t("menuOpen")}
                aria-expanded={mobileOpen}
                className={cn(
                  "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all active:scale-92 md:hidden",
                  mobileOpen
                    ? "bg-[#065bf8] text-white shadow-md"
                    : "bg-[#111111]/6 text-[#111111] hover:bg-[#111111]/10",
                )}
              >
                <span
                  className={cn(
                    "transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    mobileOpen ? "rotate-90" : "rotate-0",
                  )}
                >
                  {mobileOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </span>
              </button>
            </div>
          </div>

          <div
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden",
              mobileOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0 pointer-events-none",
            )}
          >
            <div className="overflow-hidden">
              <div className="mt-2.5 flex flex-col gap-1.5 border-t border-[#eaeaea] pb-2 pt-3">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.sectionId;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => navigateToSection(item.sectionId)}
                      className={cn(
                        "flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all active:scale-[0.98]",
                        isActive
                          ? "border-[#065bf8]/20 bg-[#065bf8]/8 font-bold text-[#065bf8]"
                          : "border-transparent bg-[#fafafa] font-medium text-[#111111] hover:bg-[#f4f4f5]",
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-xl",
                            isActive
                              ? "bg-[#065bf8]/12 text-[#065bf8]"
                              : "bg-white text-[#52525b] border border-[#eaeaea]",
                          )}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-sm">{t(item.key)}</span>
                      </span>

                      <ChevronRight
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-[#065bf8]" : "text-[#a1a1aa]",
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}

                <div className="mt-1.5 flex items-center justify-between gap-3 rounded-2xl border border-[#eaeaea] bg-[#fafafa] p-2.5">
                  <GlideSelect
                    options={LOCALE_OPTIONS}
                    value={locale}
                    onChange={switchLocale}
                    ariaLabel={t("language")}
                    prefixIcon={
                      <Globe
                        className="h-3.5 w-3.5 text-[#555555]"
                        aria-hidden="true"
                      />
                    }
                    align="left"
                    placement="auto"
                    menuWidth={184}
                    triggerClassName="!rounded-xl !h-9"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openModal("web");
                    }}
                    className="cursor-pointer rounded-xl bg-[#065bf8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0047d4]"
                  >
                    {t("contact")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>
      </div>
    </>
  );
}
