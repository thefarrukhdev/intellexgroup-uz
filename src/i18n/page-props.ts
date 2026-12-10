import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type AppLocale } from "@/i18n/routing";

type LocaleParams = Promise<{ locale: string }>;

/** Props every route under `app/[locale]` receives. */
export interface LocalePageProps<Extra extends object = object> {
  params: Promise<{ locale: string } & Extra>;
}

/** Narrows the `[locale]` segment to a supported locale; 404 otherwise. */
export async function resolveLocale(params: LocaleParams): Promise<AppLocale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return locale;
}

/**
 * For page and layout components: resolves the locale and registers it with
 * next-intl so the route stays statically renderable. Metadata functions
 * should use `resolveLocale` and pass the locale to `getTranslations`.
 */
export async function setPageLocale(params: LocaleParams): Promise<AppLocale> {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);
  return locale;
}
