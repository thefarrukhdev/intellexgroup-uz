"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LOCALE_NAMES, routing } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { rememberScrollAnchor } from "@/lib/scroll";

interface LocaleSwitcherProps {
  /** "code" → UZ RU EN (compact); "name" → O'zbekcha Русский English. */
  display?: "code" | "name";
  className?: string;
  onSelect?: () => void;
}

/**
 * Links to the current page in every locale; keeps the path. Plain links, so
 * crawlers discover each language version (footer, mobile menu).
 */
export function LocaleSwitcher({ display = "code", className, onSelect }: LocaleSwitcherProps) {
  const t = useTranslations("Navigation");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <ul
      aria-label={t("language")}
      className={cn(
        display === "code" && "font-mono text-[0.6875rem] uppercase",
        // Wraps: the full names are wider than a footer column around 1024px.
        "flex flex-wrap gap-x-4 gap-y-3",
        className,
      )}
    >
      {routing.locales.map((loc) => {
        const current = loc === locale;
        return (
          <li key={loc}>
            <Link
              href={pathname}
              locale={loc}
              scroll={false}
              hrefLang={loc}
              lang={loc}
              onClick={() => {
                rememberScrollAnchor();
                onSelect?.();
              }}
              aria-current={current ? "page" : undefined}
              className={cn(
                // Padding + negative margin: a 24px+ target without moving anything.
                "-my-1.5 inline-block min-w-6 py-1.5 transition-opacity",
                current ? "opacity-100" : "opacity-65 hover:opacity-90",
              )}
            >
              {display === "code" ? loc : LOCALE_NAMES[loc]}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
