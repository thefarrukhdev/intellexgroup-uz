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
      className="scroll-mt-20 border-b border-[var(--border)] bg-[var(--bg)] py-20 sm:py-24"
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
          <div className="mt-12 grid overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] lg:grid-cols-12">
            {/* Left 5 cols: Numbered Capability Selector */}
            <div
              role="tablist"
              aria-label={t("title")}
              className="divide-y divide-[var(--border)] border-b border-[var(--border)] lg:col-span-5 lg:border-b-0 lg:border-r"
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
                        ? "bg-[var(--surface)] text-[var(--text)]"
                        : "bg-[var(--bg)] text-[var(--text-muted)] hover:bg-[var(--surface)]/60 hover:text-[var(--text)]"
                    )}
                  >
                    <span className="flex items-center gap-3.5">
                      <span
                        className={cn(
                          "font-mono text-xs font-semibold",
                          selected
                            ? "text-[#065bf8] dark:text-[#60a5fa]"
                            : "text-[var(--text-subtle)]"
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
                        selected
                          ? "text-[#065bf8] opacity-100 dark:text-[#60a5fa]"
                          : "opacity-0"
                      )}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right 7 cols: Specification Detail Panel */}
            <div className="flex flex-col justify-between bg-[var(--surface)]/45 p-6 sm:p-8 lg:col-span-7 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
                  <span className="font-mono text-xs font-semibold text-[#065bf8] dark:text-[#60a5fa]">
                    {activeService.code} / SPECIFICATION
                  </span>
                  <span className="font-mono text-xs text-[var(--text-subtle)]">
                    {t("timelineLabel")}: {t(`items.${activeService.id}.timeline`)}
                  </span>
                </div>

                <h3 className="mt-6 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
                  {t(`items.${activeService.id}.title`)}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                  {t(`items.${activeService.id}.desc`)}
                </p>

                <div className="mt-6 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                    {t("deliverablesLabel")}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[var(--text)]">
                    {t(`items.${activeService.id}.deliverables`)}
                  </p>
                </div>

                <div className="mt-6">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                    {t("stackLabel")}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {activeService.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--text-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-[var(--border)] pt-6">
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
