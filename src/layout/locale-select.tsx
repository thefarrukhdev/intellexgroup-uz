"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_NAMES, routing, type AppLocale } from "@/i18n/routing";
import { GlideSelect, type GlideSelectOption } from "@/components/ui/glide-select";
import type { Surface } from "@/components/ui/surface";
import { cn } from "@/lib/cn";
import { rememberScrollAnchor } from "@/lib/scroll";

const OPTIONS: readonly GlideSelectOption<AppLocale>[] = routing.locales.map((locale) => ({
  value: locale,
  label: LOCALE_NAMES[locale],
  tag: locale,
}));

interface LocaleSelectProps {
  surface: Surface;
  className?: string;
}

/** Compact language dropdown for the header; keeps the current path and scroll. */
export function LocaleSelect({ surface, className }: LocaleSelectProps) {
  const t = useTranslations("Navigation");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const change = (next: AppLocale) => {
    if (next === locale) return;
    rememberScrollAnchor();
    startTransition(() => {
      router.replace(pathname, { locale: next, scroll: false });
    });
  };

  return (
    <GlideSelect
      options={OPTIONS}
      value={locale}
      onChange={change}
      ariaLabel={t("language")}
      triggerLabel={locale.toUpperCase()}
      menuWidth={176}
      className={cn(
        "glide-select--header",
        surface === "dark" && "glide-select--on-dark",
        pending && "opacity-60",
        className,
      )}
    />
  );
}
