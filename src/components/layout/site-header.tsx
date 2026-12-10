"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { IntellexLogo } from "@/components/brand/intellex-logo";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { scrollToTarget, setSmoothScrollPaused } from "@/components/motion/smooth-scroll";
import { COMPANY } from "@/config/company";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { key: "work", sectionId: "work" },
  { key: "services", sectionId: "services" },
  { key: "process", sectionId: "process" },
  { key: "company", sectionId: "company" },
] as const;

type Tone = "dark" | "light";

/** Reads the tone of whatever section sits under the header bar. */
function toneUnder(y: number): Tone {
  const stack = document.elementsFromPoint(window.innerWidth / 2, y);
  for (const el of stack) {
    const host = el.closest<HTMLElement>("[data-tone]");
    if (host && !host.closest("[data-site-header]")) {
      return host.dataset.tone === "dark" ? "dark" : "light";
    }
  }
  return "light";
}

export function SiteHeader() {
  const t = useTranslations("Navigation");
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const { openModal } = useContactModal();

  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState<Tone>("dark");
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;
    const sync = () => {
      frame = 0;
      const y = window.scrollY;
      setCompact(y > 24);
      setHidden(y > 480 && y > lastY.current + 4);
      if (y < lastY.current - 4 || y <= 480) setHidden(false);
      lastY.current = y;
      setTone(toneUnder(28));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    setSmoothScrollPaused(true);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      setSmoothScrollPaused(false);
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const goTo = useCallback(
    (sectionId: string) => {
      setOpen(false);
      if (pathname !== "/") {
        router.push(`/#${sectionId}`);
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        // Wait for the overlay to release scrolling before moving.
        requestAnimationFrame(() => scrollToTarget(el, -64));
        history.replaceState(null, "", `#${sectionId}`);
      }
    },
    [pathname, router],
  );

  const isDark = (tone === "dark" && !open) || open;

  return (
    <>
      <header
        data-site-header=""
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color,border-color] duration-500 ease-out-quint",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
          isDark ? "text-paper" : "text-ink",
          compact && !open
            ? isDark
              ? "border-b border-[var(--line-dark)] bg-ink/75 backdrop-blur-xl"
              : "border-b border-[var(--line-light)] bg-paper/80 backdrop-blur-xl"
            : "border-b border-transparent",
        )}
      >
        <div className="shell flex h-16 items-center justify-between gap-6">
          <Link
            href="/"
            aria-label={`${COMPANY.brandName} ${COMPANY.brandSub}`}
            onClick={() => setOpen(false)}
            className="shrink-0"
          >
            <IntellexLogo size="sm" tone={isDark ? "light" : "dark"} />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item, index) => (
              <button
                key={item.key}
                type="button"
                onClick={() => goTo(item.sectionId)}
                className="group flex cursor-pointer items-baseline gap-1.5 text-[0.8125rem] font-medium"
              >
                <span className="font-mono text-[0.625rem] opacity-45">
                  0{index + 1}
                </span>
                <span className="link-draw">{t(item.key)}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-5">
            <div
              role="group"
              aria-label={t("language")}
              className="hidden items-center gap-3 font-mono text-[0.6875rem] uppercase md:flex"
            >
              {routing.locales.map((loc) => (
                <Link
                  key={loc}
                  href={pathname}
                  locale={loc}
                  scroll={false}
                  aria-current={loc === locale ? "true" : undefined}
                  className={cn(
                    "transition-opacity",
                    loc === locale ? "opacity-100" : "opacity-40 hover:opacity-80",
                  )}
                >
                  {loc}
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={() => openModal("web")}
              className={cn(
                "hidden h-9 cursor-pointer items-center rounded-full px-4 text-[0.8125rem] font-medium transition-colors md:inline-flex",
                isDark
                  ? "bg-paper text-ink hover:bg-lapis-bright hover:text-paper"
                  : "bg-ink text-paper hover:bg-lapis",
              )}
            >
              {t("contact")}
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t("menuClose") : t("menuOpen")}
              onClick={() => setOpen((value) => !value)}
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center md:hidden"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute h-px w-5 bg-current transition-transform duration-500 ease-out-quint",
                  open ? "rotate-45" : "-translate-y-[4px]",
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "absolute h-px w-5 bg-current transition-transform duration-500 ease-out-quint",
                  open ? "-rotate-45" : "translate-y-[4px]",
                )}
              />
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        data-tone="dark"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed inset-0 z-40 flex flex-col bg-ink px-[var(--gutter)] pb-10 pt-24 text-paper transition-[clip-path] duration-700 ease-in-out-quart md:hidden",
          open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)]",
        )}
      >
        <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center gap-1">
          {NAV_ITEMS.map((item, index) => (
            <button
              key={item.key}
              type="button"
              onClick={() => goTo(item.sectionId)}
              className="flex cursor-pointer items-baseline gap-4 border-b border-[var(--line-dark)] py-4 text-left"
            >
              <span className="font-mono text-xs text-stone">0{index + 1}</span>
              <span className="display text-4xl">{t(item.key)}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-4 font-mono text-xs uppercase">
            {routing.locales.map((loc) => (
              <Link
                key={loc}
                href={pathname}
                locale={loc}
                onClick={() => setOpen(false)}
                aria-current={loc === locale ? "true" : undefined}
                className={loc === locale ? "opacity-100" : "opacity-45"}
              >
                {loc}
              </Link>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openModal("web");
            }}
            className="h-11 cursor-pointer rounded-full bg-paper px-5 text-sm font-medium text-ink"
          >
            {t("contact")}
          </button>
        </div>
      </div>
    </>
  );
}
