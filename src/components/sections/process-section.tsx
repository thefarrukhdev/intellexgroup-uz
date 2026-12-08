import { useTranslations } from "next-intl";
import { Layers, Quote } from "lucide-react";
import { ECOSYSTEM_PILLARS, PROCESS_STEPS } from "@/config/company";
import { Reveal } from "@/components/ui/reveal";

export function ProcessSection() {
  const t = useTranslations("Process");
  const tTrust = useTranslations("Trust");

  return (
    <section
      id="process"
      className="relative scroll-mt-24 overflow-hidden bg-[#070b16] py-24 text-slate-100 sm:py-28"
    >
      <div
        className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-[#065bf8]/20 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-[#4f39f6]/20 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-400">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />
              <span>{t("badge")}</span>
            </div>
            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              {t("title")}{" "}
              <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                {t("titleHighlight")}
              </span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              {t("subtitle")}
            </p>
          </div>
        </Reveal>

        {/* 4-step structured timeline */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step, idx) => (
            <Reveal key={step.id} delayMs={idx * 70}>
              <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition-colors hover:border-blue-400/40">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#065bf8] text-xs font-extrabold tracking-wider text-white">
                    {step.number}
                  </span>
                  <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent ml-3" />
                </div>

                <h3 className="mt-5 text-lg font-bold text-white">
                  {t(`steps.${step.id}.title`)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {t(`steps.${step.id}.desc`)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Integrated Trust & Stack Ecosystem Row */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <blockquote className="flex h-full flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-7">
              <div>
                <Quote className="h-6 w-6 text-blue-400" />
                <p className="mt-4 text-base font-medium leading-relaxed text-slate-100 sm:text-lg">
                  {tTrust("quote")}
                </p>
              </div>

              <footer className="mt-6 flex items-center gap-3 border-t border-white/10 pt-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#065bf8] to-[#4f39f6] text-xs font-extrabold text-white">
                  IX
                </div>
                <div>
                  <div className="text-sm font-bold text-white">
                    {tTrust("quoteAuthor")}
                  </div>
                  <div className="text-xs text-slate-400">
                    {tTrust("quoteRole")}
                  </div>
                </div>
              </footer>
            </blockquote>
          </Reveal>

          <Reveal delayMs={80} className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-7">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-400">
                <Layers className="h-4 w-4" />
                <span>{tTrust("stackTitle")}</span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {ECOSYSTEM_PILLARS.map((pillar) => (
                  <div
                    key={pillar.id}
                    className="rounded-2xl border border-white/10 bg-slate-950/60 p-4"
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {pillar.id}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {pillar.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
