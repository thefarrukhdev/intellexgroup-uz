"use client";

import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { COMPANY } from "@/config/company";
import { Reveal } from "@/components/ui/reveal";
import { useContactModal } from "@/components/providers/contact-modal-provider";

export function PartnershipSection() {
  const t = useTranslations("Partnership");
  const { openModal } = useContactModal();

  return (
    <section
      id="partnership"
      className="scroll-mt-20 border-t border-[#eaeaea] bg-[#fafafa] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#111111] sm:text-3xl">
                {t("title")}
              </h2>
              <p className="mt-2 text-base text-[#555555]">
                {t("description")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openModal("partnership")}
                className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-[#065bf8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0047d4]"
              >
                <span>{t("cta")}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href={COMPANY.socials.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-lg border border-[#eaeaea] bg-white px-5 py-3 text-sm font-semibold text-[#111111] transition-colors hover:border-[#cccccc]"
              >
                {t("telegramCta")}
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
