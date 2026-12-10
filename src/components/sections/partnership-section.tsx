"use client";

import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { COMPANY } from "@/config/company";
import { Magnet } from "@/components/ui/magnet";
import { ParallaxLayer } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { StarBorder } from "@/components/ui/star-border";
import { useContactModal } from "@/components/providers/contact-modal-provider";

export function PartnershipSection() {
  const t = useTranslations("Partnership");
  const { openModal } = useContactModal();

  return (
    <section
      id="partnership"
      className="scroll-mt-20 bg-transparent py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ParallaxLayer
          speedY={-16}
          scaleRange={[0.98, 1]}
          rotateXRange={[2, 0]}
        >
          <Reveal variant="blur">
            <div className="rounded-2xl border border-[#18181b] bg-[#09090b] p-8 text-white shadow-[0_28px_60px_-24px_rgba(9,9,11,0.45)] sm:p-12">
              <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#60a5fa]">
                    {t("kicker")}
                  </p>
                  <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                    {t("titleBefore")}
                    <span className="font-semibold text-[#60a5fa]">
                      {t("titleEmphasis")}
                    </span>
                    {t("titleAfter")}
                  </h2>
                  <p className="mt-3 text-base text-zinc-400">
                    {t("description")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3.5">
                  <Magnet>
                    <button
                      type="button"
                      onClick={() => openModal("partnership")}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#065bf8] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(6,91,248,0.55)] transition-colors hover:bg-[#1d6bf9]"
                    >
                      <span>{t("cta")}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </Magnet>

                  <StarBorder
                    as="a"
                    href={COMPANY.socials.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    theme="dark"
                    hover="reveal"
                    radius={8}
                    className="px-5 py-3.5 text-sm font-semibold"
                  >
                    {t("telegramCta")}
                  </StarBorder>
                </div>
              </div>
            </div>
          </Reveal>
        </ParallaxLayer>
      </div>
    </section>
  );
}
