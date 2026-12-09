"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { SERVICES } from "@/config/company";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { cn } from "@/lib/utils";

export function ServicesSection() {
  const t = useTranslations("Services");
  const { openModal } = useContactModal();
  const [activeIndex, setActiveIndex] = useState(0);

  const activeService = SERVICES[activeIndex] ?? SERVICES[0]!;

  return (
    <section
      id="services"
      className="scroll-mt-20 border-b border-[#0d0f14]/10 bg-[#f6f5f1] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            indexLabel={t("indexLabel")}
            title={t("title")}
            subtitle={t("subtitle")}
          />
        </Reveal>

        <Reveal delayMs={70}>
          <div className="mt-12 grid overflow-hidden rounded-2xl border border-[#0d0f14]/10 bg-white shadow-[0_14px_40px_-24px_rgba(13,15,20,0.12)] lg:grid-cols-12">
            <div
              role="tablist"
              aria-label={t("title")}
              className="divide-y divide-[#0d0f14]/10 border-b border-[#0d0f14]/10 lg:col-span-5 lg:border-b-0 lg:border-r"
            >
              {SERVICES.map((service, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={service.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "cursor-pointer flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors sm:px-6",
                      selected
                        ? "bg-[#f6f5f1] text-[#0d0f14]"
                        : "bg-white text-[#4a5160] hover:bg-[#f6f5f1]/60 hover:text-[#0d0f14]"
                    )}
                  >
                    <span className="flex items-center gap-3.5">
                      <span
                        className={cn(
                          "font-mono-tech text-xs font-semibold",
                          selected ? "text-[#065bf8]" : "text-[#6f7685]"
                        )}
                      >
                        {service.code}
                      </span>
                      <span className="text-sm font-semibold sm:text-base">
                        {t(`items.${service.id}.title`)}
                      </span>
                    </span>

                    <ArrowRight
                      className={cn(
                        "h-4 w-4 shrink-0 transition-opacity",
                        selected ? "text-[#065bf8] opacity-100" : "opacity-0"
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between bg-white p-6 sm:p-8 lg:col-span-7 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0d0f14]/10 pb-4">
                  <span className="font-mono-tech text-xs font-semibold text-[#065bf8]">
                    {activeService.code} / SPECIFICATION
                  </span>
                  <span className="font-mono-tech text-xs text-[#6f7685]">
                    {t("timelineLabel")}: {t(`items.${activeService.id}.timeline`)}
                  </span>
                </div>

                <h3 className="mt-6 text-2xl font-bold tracking-tight text-[#0d0f14] sm:text-3xl">
                  {t(`items.${activeService.id}.title`)}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#4a5160] sm:text-base">
                  {t(`items.${activeService.id}.desc`)}
                </p>

                <div className="mt-6 rounded-xl border border-[#0d0f14]/10 bg-[#f6f5f1] p-4">
                  <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#6f7685]">
                    {t("deliverablesLabel")}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#0d0f14]">
                    {t(`items.${activeService.id}.deliverables`)}
                  </p>
                </div>

                <div className="mt-6">
                  <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#6f7685]">
                    {t("stackLabel")}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {activeService.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono-tech rounded-md border border-[#0d0f14]/10 bg-[#f6f5f1] px-2.5 py-1 text-xs font-medium text-[#4a5160]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-[#0d0f14]/10 pt-6">
                <button
                  type="button"
                  onClick={() => openModal(activeService.id)}
                  className="btn-tactile cursor-pointer inline-flex items-center gap-2 rounded-lg bg-[#065bf8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0047d4]"
                >
                  <span>{t("cta")}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
