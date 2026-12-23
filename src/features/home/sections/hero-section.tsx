"use client";

import type { CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import { COMPANY } from "@/config/site";
import { VENTURES } from "@/content/ventures";
import { GirihField } from "@/features/girih/girih-field";
import { useContactModal } from "@/features/contact/components/contact-modal-provider";
import { useSectionNavigation } from "@/hooks/use-section-navigation";
import { ExternalLink } from "@/components/ui/external-link";
import { MetaList } from "@/components/ui/meta-list";
import { PillButton } from "@/components/ui/pill";
import { SplitLines } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";

const TITLE_ID = "hero-title";

/**
 * Width of the widest headline line, in em, per locale (measured, with slack).
 * Feeds `--title-em` for the `hero-title` utility (globals.css), which sizes the
 * headline so this line fits the shell; without it the Russian line
 * ("Программные системы") breaks into a fourth line on wide screens.
 * Re-measure when the `Hero.lines` copy changes.
 */
const TITLE_WIDEST_LINE_EM: Record<AppLocale, number> = { uz: 8.2, en: 6.6, ru: 10.9 };

export function HeroSection() {
  const t = useTranslations("Hero");
  const locale = useLocale();
  const { openModal } = useContactModal();
  const navigateToSection = useSectionNavigation();
  const meta = [
    { label: t("metaEntity"), value: COMPANY.legalShort },
    { label: t("metaFounded"), value: `${COMPANY.founded} · ${t("city")}` },
    {
      label: t("metaLive"),
      value: (
        <span className="flex gap-3">
          {VENTURES.map((venture) => (
            <ExternalLink key={venture.id} href={venture.url} arrow>
              {venture.domain}
            </ExternalLink>
          ))}
        </span>
      ),
    },
  ];

  return (
    <Section
      tone="dark"
      aria-labelledby={TITLE_ID}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      <GirihField className="-z-10" />
      {/* Scrim: the lattice stays vivid on the open side and fades out behind the copy
          (bottom-up on narrow screens where the copy spans the width, left-to-right from `lg`). */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--color-ink)_0%,rgb(10_11_14/0.78)_40%,transparent_85%)] lg:bg-[linear-gradient(to_right,var(--color-ink)_0%,rgb(10_11_14/0.86)_32%,rgb(10_11_14/0.4)_62%,transparent_92%)]"
      />

      <div
        style={{ "--title-em": TITLE_WIDEST_LINE_EM[locale] } as CSSProperties}
        className="shell flex flex-1 flex-col justify-end pt-24 pb-8 sm:pt-32 sm:pb-14 lg:justify-center [@media(max-height:32rem)]:pt-24"
      >
        <p className="flex items-start gap-3 label text-paper/60">
          {/* Rule sits on the first line's x-height, so a wrapped eyebrow stays aligned. */}
          <span aria-hidden="true" className="mt-[0.5rem] h-px w-8 shrink-0 bg-lapis-bright" />
          <span className="text-balance">{t("eyebrow")}</span>
        </p>

        <SplitLines
          as="h1"
          id={TITLE_ID}
          lines={t.raw("lines") as string[]}
          accentLine={1}
          delayMs={250}
          className="mt-5 max-w-[22ch] hero-title display sm:mt-6"
        />

        <div className="mt-8 max-w-md sm:mt-10 md:max-w-xl xl:max-w-lg">
          <p className="text-base leading-relaxed text-paper/75 md:text-lg xl:text-xl">
            {t("description")}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <PillButton
              surface="dark"
              arrow
              className="w-full sm:w-auto"
              onClick={() => openModal("web")}
            >
              {t("ctaPrimary")}
            </PillButton>
            <PillButton
              surface="dark"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => navigateToSection("work")}
            >
              {t("ctaSecondary")}
            </PillButton>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--line-dark)]">
        <div className="shell grid grid-cols-2 gap-x-6 gap-y-4 py-5 text-xs md:grid-cols-3">
          <MetaList
            surface="dark"
            items={meta}
            className="contents"
            itemClassName="last:col-span-2 md:last:col-span-1"
          />
        </div>
      </div>
    </Section>
  );
}
