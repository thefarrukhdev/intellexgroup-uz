"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { HOME_SECTIONS, type HomeSectionId } from "@/config/navigation";
import { COMPANY } from "@/config/site";
import { IntellexLogo } from "@/components/brand/intellex-logo";
import { useContactModal } from "@/features/contact/components/contact-modal-provider";
import { setScrollPaused } from "@/lib/scroll";
import { LocaleSelect } from "@/layout/locale-select";
import { PillButton } from "@/components/ui/pill";
import { cn } from "@/lib/cn";
import { formatIndex } from "@/lib/format";
import { MobileMenu } from "./mobile-menu";
import { useHeaderState } from "./use-header-state";
import { useSectionNavigation } from "@/hooks/use-section-navigation";

const MOBILE_MENU_ID = "mobile-menu";

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const pathname = usePathname();
  const { openModal } = useContactModal();
  const navigateToSection = useSectionNavigation();
  const { tone, compact, hidden } = useHeaderState(pathname);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    setScrollPaused(true);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      setScrollPaused(false);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const goTo = (id: HomeSectionId) => {
    setMenuOpen(false);
    navigateToSection(id);
  };

  const openContact = () => {
    setMenuOpen(false);
    openModal("web");
  };

  // The open menu is always dark; otherwise follow the section underneath.
  const dark = menuOpen || tone === "dark";
  const surface = dark ? "dark" : "light";

  return (
    <>
      <header
        data-site-header=""
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[transform,background-color,color,border-color] duration-500 ease-out-quint",
          hidden && !menuOpen ? "-translate-y-full" : "translate-y-0",
          dark ? "text-paper" : "text-ink",
          !compact || menuOpen
            ? "border-transparent"
            : dark
              ? "border-[var(--line-dark)] bg-ink/75 backdrop-blur-xl"
              : "border-[var(--line-light)] bg-paper/80 backdrop-blur-xl",
        )}
      >
        <div className="shell flex h-16 items-center justify-between gap-6">
          <Link
            href="/"
            aria-label={`${COMPANY.brandName} ${COMPANY.brandSub}`}
            onClick={closeMenu}
            className="shrink-0"
          >
            <IntellexLogo size="sm" surface={surface} />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {HOME_SECTIONS.map((section, index) => (
              <button
                key={section}
                type="button"
                onClick={() => goTo(section)}
                className="flex cursor-pointer items-baseline gap-1.5 text-[0.8125rem] font-medium"
              >
                <span className="font-mono text-[0.625rem] opacity-45">
                  {formatIndex(index + 1)}
                </span>
                <span className="link-draw">{t(section)}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-5">
            <LocaleSelect surface={surface} className="hidden md:inline-block" />
            <PillButton
              surface={surface}
              size="sm"
              onClick={openContact}
              className="hidden md:inline-flex"
            >
              {t("contact")}
            </PillButton>

            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls={MOBILE_MENU_ID}
              aria-label={menuOpen ? t("menuClose") : t("menuOpen")}
              onClick={() => setMenuOpen((value) => !value)}
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center md:hidden"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute h-px w-5 bg-current transition-transform duration-500 ease-out-quint",
                  menuOpen ? "rotate-45" : "-translate-y-[4px]",
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "absolute h-px w-5 bg-current transition-transform duration-500 ease-out-quint",
                  menuOpen ? "-rotate-45" : "translate-y-[4px]",
                )}
              />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        id={MOBILE_MENU_ID}
        open={menuOpen}
        onNavigate={goTo}
        onContact={openContact}
        onClose={closeMenu}
      />
    </>
  );
}
