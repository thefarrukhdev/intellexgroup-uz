"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, Check, Terminal } from "lucide-react";
import { SERVICES, type ServiceItem } from "@/config/company";
import { Magnet } from "@/components/ui/magnet";
import { ParallaxLayer } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { cn } from "@/lib/utils";

export function ServicesSection() {
  const t = useTranslations("Services");
  const { openModal } = useContactModal();
  const listRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<ServiceItem["id"]>(SERVICES[0].id);

  const selected =
    SERVICES.find((service) => service.id === activeId) ?? SERVICES[0];

  const moveHighlight = (row: HTMLButtonElement) => {
    const pill = pillRef.current;
    const list = listRef.current;
    if (!pill || !list) return;
    const listRect = list.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    pill.style.opacity = "1";
    pill.style.height = `${rowRect.height}px`;
    pill.style.transform = `translate3d(0, ${rowRect.top - listRect.top}px, 0)`;
  };

  const clearHighlight = () => {
    const pill = pillRef.current;
    if (!pill) return;
    pill.style.opacity = "0";
  };

  return (
    <section
      id="services"
      className="scroll-mt-20 bg-transparent py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader
          kicker={t("kicker")}
          title={t("title")}
          subtitle={t("subtitle")}
        />

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-12">
          <div
            ref={listRef}
            onMouseLeave={clearHighlight}
            className="glide-list divide-y divide-[#eaeaea] border-t border-[#eaeaea] lg:col-span-6"
          >
            <div ref={pillRef} aria-hidden="true" className="glide-list__pill" />

            {SERVICES.map((service, idx) => {
              const isSelected = service.id === selected.id;
              return (
                <Reveal key={service.id} delayMs={idx * 55}>
                  <button
                    type="button"
                    onMouseEnter={(e) => {
                      moveHighlight(e.currentTarget);
                      setActiveId(service.id);
                    }}
                    onFocus={(e) => {
                      moveHighlight(e.currentTarget);
                      setActiveId(service.id);
                    }}
                    onBlur={clearHighlight}
                    onClick={() => openModal(service.id)}
                    className="group relative z-[1] flex w-full cursor-pointer items-center justify-between gap-4 py-4.5 text-left outline-none"
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={cn(
                          "mt-0.5 font-mono text-xs font-semibold transition-colors",
                          isSelected ? "text-[#065bf8]" : "text-[#a1a1aa]",
                        )}
                      >
                        {service.code}
                      </span>
                      <div>
                        <h3
                          className={cn(
                            "text-base font-semibold transition-colors",
                            isSelected ? "text-[#065bf8]" : "text-[#111111]",
                          )}
                        >
                          {t(`items.${service.id}.title`)}
                        </h3>
                        <p className="mt-1 text-sm text-[#555555]">
                          {t(`items.${service.id}.desc`)}
                        </p>
                      </div>
                    </div>

                    <ArrowRight
                      aria-hidden="true"
                      className={cn(
                        "h-4 w-4 shrink-0 transition-transform duration-200",
                        isSelected
                          ? "translate-x-1 text-[#065bf8]"
                          : "text-[#a1a1aa] group-hover:translate-x-1 group-hover:text-[#111111]",
                      )}
                    />
                  </button>
                </Reveal>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-6">
            <ParallaxLayer speedY={-12} rotateXRange={[2, -1]}>
              <Reveal variant="scale" delayMs={120}>
                <SpotlightCard>
                  <div key={selected.id} className="panel-swap p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eaeaea] pb-4">
                      <span className="font-mono text-xs font-semibold text-[#065bf8]">
                        {selected.code} / {t(`items.${selected.id}.title`)}
                      </span>
                      <span className="rounded-md border border-[#eaeaea] bg-white px-2.5 py-1 text-xs font-medium text-[#52525b]">
                        {t("timelineLabel")}:{" "}
                        <strong className="font-semibold text-[#111111]">
                          {t(`items.${selected.id}.timeline`)}
                        </strong>
                      </span>
                    </div>

                    <p className="mt-5 text-base leading-relaxed text-[#111111]">
                      {t(`items.${selected.id}.desc`)}
                    </p>

                    <div className="mt-5 flex items-center gap-2 rounded-lg border border-[#eaeaea] bg-[#fafafa] px-3.5 py-2.5 font-mono text-[11px] text-[#52525b]">
                      <Terminal
                        className="h-3.5 w-3.5 shrink-0 text-[#065bf8]"
                        aria-hidden="true"
                      />
                      <span className="truncate">{selected.endpoint}</span>
                    </div>

                    <div className="mt-6">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#888888]">
                        {t("deliverablesLabel")}
                      </p>
                      <ul className="mt-3 space-y-2.5">
                        {[0, 1, 2].map((idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm text-[#52525b]"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#065bf8]"
                              aria-hidden="true"
                            />
                            <span>
                              {t(`items.${selected.id}.deliverables.${idx}`)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 border-t border-[#eaeaea] pt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#888888]">
                        {t("stackLabel")}
                      </p>
                      <p className="mt-1 font-mono text-xs font-medium text-[#111111]">
                        {selected.stack}
                      </p>
                    </div>

                    <div className="mt-6">
                      <Magnet className="w-full">
                        <button
                          type="button"
                          onClick={() => openModal(selected.id)}
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#065bf8]"
                        >
                          <span>{t("cta")}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </Magnet>
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            </ParallaxLayer>
          </div>
        </div>
      </div>
    </section>
  );
}
