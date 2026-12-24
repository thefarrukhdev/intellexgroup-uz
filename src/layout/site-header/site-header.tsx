"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { HOME_SECTIONS } from "@/config/navigation";
import { IntellexLogo } from "@/components/brand/intellex-logo";
import { useContactModal } from "@/features/contact/components/contact-modal-provider";
import { FOCUSABLE_SELECTOR, wrapTabFocus } from "@/lib/focus";
import { setScrollPaused } from "@/lib/scroll";
import { LocaleSelect } from "@/layout/locale-select";
import { PillButton } from "@/components/ui/pill";
import { cn } from "@/lib/cn";
import { MobileMenu } from "./mobile-menu";
import { useHeaderState } from "./use-header-state";
import { SectionLink } from "@/layout/section-link";

const MOBILE_MENU_ID = "mobile-menu";

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const pathname = usePathname();
  const { openModal } = useContactModal();
  const { tone, compact, hidden, section: currentSection } = useHeaderState(pathname);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  /** A click with `detail === 0` is Enter/Space: only then should the first link show a focus ring. */
  const openedByKeyboard = useRef(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    setScrollPaused(true);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const menu = document.getElementById(MOBILE_MENU_ID);
    const firstItem = menu?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    // The menu is inert until open; focus its first link once that has applied.
    const focusTimer = window.setTimeout(
      () => firstItem?.focus({ focusVisible: openedByKeyboard.current } as FocusOptions),
      50,
    );

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      // The toggle sits in the header, outside the menu: trap Tab across both.
      const items = Array.from(menu?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? []);
      if (menuButtonRef.current) items.unshift(menuButtonRef.current);
      wrapTabFocus(event, items);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      setScrollPaused(false);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const openContact = () => {
    setMenuOpen(false);
    openModal("web");
  };

  // The open menu is always dark; otherwise follow the section underneath.
  const dark = menuOpen || tone === "dark";
  const surface = dark ? "dark" : "light";
  const pill = compact && !menuOpen;

  return (
    <>
      <header
        data-site-header=""
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,color] duration-500 ease-out-quint",
          hidden && !menuOpen ? "-translate-y-full" : "translate-y-0",
          dark ? "text-paper" : "text-ink",
        )}
      >
        {/* At the top the bar is flat and transparent; once scrolled it floats as a pill. */}
        <div
          className={cn(
            "shell transition-[padding] duration-500 ease-out-quint",
            pill ? "pt-3" : "pt-0",
          )}
        >
          <div
            className={cn(
              "flex items-center justify-between gap-6 rounded-full border transition-[height,padding,background-color,border-color] duration-500 ease-out-quint lg:grid lg:grid-cols-[1fr_auto_1fr]",
              pill
                ? cn(
                    "h-14 px-5 backdrop-blur-xl",
                    dark
                      ? "border-[var(--line-dark)] bg-ink/75"
                      : "border-[var(--line-light)] bg-paper/80",
                  )
                : "h-16 border-transparent px-0",
            )}
          >
            <Link href="/" onClick={closeMenu} className="shrink-0 justify-self-start">
              <IntellexLogo size="sm" surface={surface} />
            </Link>

            <nav aria-label={t("primary")} className="hidden items-center gap-8 lg:flex">
              {HOME_SECTIONS.map((section) => (
                <SectionLink
                  key={section}
                  section={section}
                  aria-current={currentSection === section ? "true" : undefined}
                  className="py-2 text-[0.9375rem] font-medium"
                >
                  <span className="link-draw">{t(section)}</span>
                </SectionLink>
              ))}
            </nav>

            <div className="flex items-center gap-5 justify-self-end">
              {/* Wrapper hides it: the select's own display rule outranks `hidden`. */}
              <div className="hidden lg:block">
                <LocaleSelect surface={surface} />
              </div>
              <PillButton
                surface={surface}
                size="sm"
                onClick={openContact}
                className="hidden lg:inline-flex"
              >
                {t("contact")}
              </PillButton>

              <button
                ref={menuButtonRef}
                type="button"
                aria-expanded={menuOpen}
                aria-controls={MOBILE_MENU_ID}
                aria-label={menuOpen ? t("menuClose") : t("menuOpen")}
                onClick={(event) => {
                  openedByKeyboard.current = event.detail === 0;
                  setMenuOpen((value) => !value);
                }}
                className="relative flex h-11 w-11 cursor-pointer items-center justify-center lg:hidden"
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
        </div>
      </header>

      <MobileMenu
        id={MOBILE_MENU_ID}
        open={menuOpen}
        currentSection={currentSection}
        onSelect={closeMenu}
        onContact={openContact}
        onClose={closeMenu}
      />
    </>
  );
}
