"use client";

import { useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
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

export function HeroSection() {
  const t = useTranslations("Hero");
  const { openModal } = useContactModal();
  const navigateToSection = useSectionNavigation();
  const readoutRef = useRef<HTMLSpanElement>(null);

  // Written straight to the DOM: no React render per animation frame.
  const onReadout = useCallback((text: string) => {
    if (readoutRef.current) readoutRef.current.textContent = text;
  }, []);

  const meta = [
    { label: t("metaEntity"), value: COMPANY.legalShort },
    { label: t("metaFounded"), value: `${COMPANY.founded} · ${COMPANY.city}` },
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
      <GirihField className="-z-10" onReadout={onReadout} />

      <div className="shell flex flex-1 flex-col justify-end pt-32 pb-10 sm:pb-14">
        <p className="flex items-center gap-3 label text-paper/60">
          <span aria-hidden="true" className="h-px w-8 bg-lapis-bright" />
          {t("eyebrow")}
        </p>

        <SplitLines
          as="h1"
          id={TITLE_ID}
          lines={t.raw("lines") as string[]}
          accentLine={1}
          delayMs={250}
          className="mt-6 max-w-[14ch] text-[clamp(2.9rem,8.4vw,8.25rem)] display"
        />

        <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-end">
          <p className="max-w-md text-base leading-relaxed text-paper/70 md:col-span-5 md:text-lg">
            {t("description")}
          </p>
          <div className="flex flex-wrap gap-3 md:col-span-7 md:justify-end">
            <PillButton surface="dark" arrow onClick={() => openModal("web")}>
              {t("ctaPrimary")}
            </PillButton>
            <PillButton surface="dark" variant="outline" onClick={() => navigateToSection("work")}>
              {t("ctaSecondary")}
            </PillButton>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--line-dark)]">
        <div className="shell grid grid-cols-2 gap-y-4 py-5 text-xs md:grid-cols-4">
          <MetaList surface="dark" items={meta} className="contents" />
          <div className="hidden md:block md:text-right">
            <p className="label text-paper/60">{t("readoutLabel")}</p>
            <p aria-hidden="true" className="mt-1.5 font-mono text-paper/85">
              <span ref={readoutRef}>r/R 0.765 · {"{8/2}"}</span>
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
