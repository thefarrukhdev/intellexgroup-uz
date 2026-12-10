import { routing } from "@/i18n/routing";
import type { LocalePageProps } from "@/i18n/page-props";
import { OG_CONTENT_TYPE, OG_SIZE } from "@/features/og/og-image";
import { legalOgImage } from "@/features/legal/legal-og-image";

export const alt = "INTELLEX Group";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function Image({ params }: LocalePageProps) {
  return legalOgImage("privacy", params);
}
