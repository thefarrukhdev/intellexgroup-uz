import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui/section";

interface LegalDocumentLayoutProps {
  badge: string;
  title: string;
  /** Lede under the title; defaults to the "last updated" note. */
  subtitle?: string;
  children: ReactNode;
}

/** Shared frame for FAQ, privacy and terms: back link, heading, body. */
export function LegalDocumentLayout({
  badge,
  title,
  subtitle,
  children,
}: LegalDocumentLayoutProps) {
  const t = useTranslations("LegalPages");

  return (
    <Section tone="light" className="pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div className="mx-auto max-w-3xl px-[var(--gutter)]">
        <Link href="/" className="link-draw label text-stone-dark">
          ← {t("backHome")}
        </Link>

        <header className="mt-10">
          <p className="label text-lapis">{badge}</p>
          {/* Fluid on phones: "конфиденциальности" at 36px is wider than a 360px screen. */}
          <h1 className="mt-3 text-[min(7.4vw,2.25rem)] display hyphens-auto sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-base text-stone-dark">{subtitle ?? t("lastUpdated")}</p>
        </header>

        <div className="mt-12 divide-y divide-[var(--line-light)] border-y border-[var(--line-light)]">
          {children}
        </div>
      </div>
    </Section>
  );
}
