import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["uz", "ru", "en"],
  defaultLocale: "uz",
  localePrefix: "always",
  // Always open in Uzbek; the visitor switches language explicitly.
  localeDetection: false,
});

export type AppLocale = (typeof routing.locales)[number];

/** Each locale's name in its own language (endonym), for language pickers. */
export const LOCALE_NAMES: Record<AppLocale, string> = {
  uz: "O'zbekcha",
  ru: "Русский",
  en: "English",
};
