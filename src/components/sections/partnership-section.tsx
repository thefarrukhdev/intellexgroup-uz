"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, Send } from "lucide-react";
import { COMPANY } from "@/config/company";
import { SERVICE_TOPICS } from "@/lib/contact-schema";
import { Reveal } from "@/components/ui/reveal";
import { useContactModal } from "@/components/providers/contact-modal-provider";

export function PartnershipSection() {
  const t = useTranslations("Partnership");
  const tModal = useTranslations("ContactModal");
  const { openModal } = useContactModal();

  return (
    <section
      id="partnership"
      className="scroll-mt-20 bg-[#08090c] py-20 text-white sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid items-center gap-10 rounded-2xl border border-white/10 bg-[#111319] p-7 sm:p-10 lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-7">
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#60a5fa]">
                {t("indexLabel")}
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                {t("title")}
              </h2>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                {t("description")}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => openModal("partnership")}
                  className="btn-tactile cursor-pointer inline-flex items-center justify-center gap-2 rounded-lg bg-[#065bf8] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#0047d4]"
                >
                  <span>{t("cta")}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <a
                  href={COMPANY.socials.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tactile inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white hover:border-white/30 hover:bg-white/[0.08]"
                >
                  <Send className="h-4 w-4" />
                  <span>{t("telegramCta")}</span>
                </a>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#08090c] p-5 lg:col-span-5">
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t("quickLabel")}
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2">
                {SERVICE_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => openModal(topic)}
                    className="cursor-pointer rounded-md border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#3b82f6] hover:bg-[#065bf8] hover:text-white"
                  >
                    {tModal(`topics.${topic}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
