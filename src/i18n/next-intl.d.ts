import type { routing } from "@/i18n/routing";
import type messages from "@/messages/en.json";

/**
 * Types every translation key against the English catalogue, so a typo or a
 * removed key is a compile error instead of a runtime fallback.
 */
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
