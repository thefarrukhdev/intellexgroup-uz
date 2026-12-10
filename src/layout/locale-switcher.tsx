"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/cn";

const LOCALE_NAMES: Record<AppLocale, string> = {
  uz: "O'zbekcha",
  ru: "Русский",
  en: "English",
};

interface LocaleSwitcherProps {
  /** "code" → UZ RU EN (compact); "name" → O'zbekcha Русский English. */
  display?: "code" | "name";
  className?: string;
  onSelect?: () => void;
}

/** Links to the current page in every locale; keeps the path. */
export function LocaleSwitcher({ display = "code", className, onSelect }: LocaleSwitcherProps) {
  const t = useTranslations("Navigation");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <ul
      aria-label={t("language")}
      className={cn(
        display === "code" && "font-mono text-[0.6875rem] uppercase",
        "flex gap-4",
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
              onClick={onSelect}
              aria-current={current ? "page" : undefined}
              className={cn(
                "transition-opacity",
                current ? "opacity-100" : "opacity-45 hover:opacity-90",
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
