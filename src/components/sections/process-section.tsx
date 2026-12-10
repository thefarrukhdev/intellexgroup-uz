"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { PROCESS_STEPS } from "@/config/company";
import { ParallaxLayer } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { cn } from "@/lib/utils";

export function ProcessSection() {
  const t = useTranslations("Process");
  const [activeIndex, setActiveIndex] = useState(0);

  const currentStep = PROCESS_STEPS[activeIndex] ?? PROCESS_STEPS[0];
  const progressPercent = ((activeIndex + 1) / PROCESS_STEPS.length) * 100;

  return (
    <section
      id="process"
      className="scroll-mt-20 bg-transparent py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader
          kicker={t("kicker")}
          title={t("title")}
          subtitle={t("subtitle")}
        />

        <ParallaxLayer
          speedY={-14}
          rotateXRange={[2.5, -1.5]}
          scaleRange={[0.985, 1]}
        >
          <Reveal variant="scale" delayMs={90}>
            <div className="mt-10 overflow-hidden rounded-xl border border-[#eaeaea] bg-white shadow-[0_18px_42px_-24px_rgba(17,17,17,0.12)]">
              <div className="h-[2px] w-full bg-[#f4f4f5]" aria-hidden="true">
                <div
                  className="h-full bg-[#065bf8] transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div
                role="tablist"
                aria-label={t("title")}
                className="grid border-b border-[#eaeaea] sm:grid-cols-4 sm:divide-x sm:divide-[#eaeaea]"
              >
                {PROCESS_STEPS.map((step, index) => {
                  const isSelected = index === activeIndex;
                  const isCompleted = index < activeIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveIndex(index)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-3 border-b border-[#eaeaea] px-5 py-4 text-left transition-colors sm:border-b-0",
                        isSelected
                          ? "bg-white"
                          : "bg-white hover:bg-[#fafafa]",
                      )}
                    >
                      <div className="min-w-0">
                        <span
                          className={cn(
                            "block font-mono text-[11px] font-semibold",
                            isSelected || isCompleted
                              ? "text-[#065bf8]"
                              : "text-[#888888]",
                          )}
                        >
                          {step.code}
                        </span>
                        <span
                          className={cn(
                            "mt-0.5 block truncate text-sm font-semibold",
                            isSelected ? "text-[#111111]" : "text-[#555555]",
                          )}
                        >
                          {t(`steps.${step.id}.title`)}
                        </span>
                      </div>

                      {isCompleted && (
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eff6ff] text-[#065bf8]">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div
                key={currentStep.id}
                role="tabpanel"
                className="panel-swap grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-7">
                  <div className="inline-flex items-center gap-2 rounded-md border border-[#eaeaea] bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#52525b]">
                    <span>{currentStep.code}</span>
                    <span className="text-[#d4d4d8]">/</span>
                    <span>{t(`steps.${currentStep.id}.duration`)}</span>
                  </div>

                  <h3 className="mt-4 text-xl font-bold tracking-tight text-[#111111] sm:text-2xl">
                    {t(`steps.${currentStep.id}.title`)}
                  </h3>

                  <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#555555] sm:text-base">
                    {t(`steps.${currentStep.id}.summary`)}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {[0, 1].map((idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-[#111111]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#065bf8]"
                          aria-hidden="true"
                        />
                        <span>{t(`steps.${currentStep.id}.points.${idx}`)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between gap-6 rounded-xl border border-[#eaeaea] bg-white p-5 lg:col-span-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#888888]">
                      {t("deliverableLabel")}
                    </p>
                    <p className="mt-1.5 text-base font-semibold text-[#111111]">
                      {t(`steps.${currentStep.id}.deliverable`)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#eaeaea] pt-4">
                    <button
                      type="button"
                      disabled={activeIndex === 0}
                      onClick={() =>
                        setActiveIndex((prev) => Math.max(0, prev - 1))
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#eaeaea] bg-white px-3.5 py-2 text-xs font-semibold text-[#111111] transition-colors hover:border-[#cccccc] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t("prev")}</span>
                    </button>

                    <span className="font-mono text-xs text-[#888888] tabular-nums">
                      {activeIndex + 1} / {PROCESS_STEPS.length}
                    </span>

                    <button
                      type="button"
                      disabled={activeIndex === PROCESS_STEPS.length - 1}
                      onClick={() =>
                        setActiveIndex((prev) =>
                          Math.min(PROCESS_STEPS.length - 1, prev + 1),
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#065bf8] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span>{t("next")}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </ParallaxLayer>
      </div>
    </section>
  );
}
