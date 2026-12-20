"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LOCALE_NAMES, routing } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { rememberScrollAnchor } from "@/lib/scroll";

interface LocaleSwitcherProps {
  /** "code" → UZ RU EN (compact); "touch" → the codes as 44px buttons; "name" → full names. */
  display?: "code" | "touch" | "name";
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
        display === "touch" && "font-mono text-sm uppercase",
        // Wraps: the full names are wider than a footer column around 1024px.
        "flex flex-wrap",
        display === "touch" ? "gap-1" : "gap-x-4 gap-y-3",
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
                "transition-opacity",
                display === "touch"
                  ? cn(
                      "flex size-11 items-center justify-center rounded-full border",
                      current ? "border-current/30" : "border-transparent",
                    )
                  : // Padding + negative margin: a 24px+ target without moving anything.
                    "-my-1.5 inline-block min-w-6 py-1.5",
                current ? "opacity-100" : "opacity-65 hover:opacity-90",
              )}
            >
              {display === "name" ? LOCALE_NAMES[loc] : loc}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
