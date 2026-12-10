import { useTranslations } from "next-intl";
import { PROCESS_STEPS } from "@/config/company";
import { Reveal, SplitLines } from "@/components/ui/reveal";

export function ProcessSection() {
  const t = useTranslations("Process");

  return (
    <section id="process" data-tone="light" className="bg-paper py-28 text-ink sm:py-40">
      <div className="shell">
        <header className="grid gap-6 md:grid-cols-12">
          <p className="label text-stone-dark md:col-span-3">03 — {t("kicker")}</p>
          <div className="md:col-span-9">
            <SplitLines
              lines={[t("title")]}
              className="display max-w-[18ch] text-[clamp(2.25rem,5vw,4.5rem)]"
            />
            <p className="mt-5 max-w-xl text-base text-stone-dark">{t("subtitle")}</p>
          </div>
        </header>

        <div className="relative mt-16 sm:mt-24">
          <div className="h-px w-full bg-[var(--line-light)]" />
          <div aria-hidden="true" className="scrub-rule absolute inset-x-0 top-0 h-px bg-lapis" />

          <ol className="grid md:grid-cols-4">
            {PROCESS_STEPS.map((step, index) => {
              const points = t.raw(`steps.${step.id}.points`) as string[];
              return (
                <li
                  key={step.id}
                  className="border-b border-[var(--line-light)] py-8 md:border-b-0 md:border-l md:px-6 md:first:border-l-0 md:first:pl-0"
                >
                  <Reveal delayMs={index * 90} className="flex h-full flex-col">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-serif text-5xl italic leading-none text-lapis">
                        {step.code}
                      </span>
                      <span className="font-mono text-[0.6875rem] text-stone-dark">
                        {t(`steps.${step.id}.duration`)}
                      </span>
                    </div>
                    <h3 className="mt-8 text-xl font-medium tracking-[-0.02em]">
                      {t(`steps.${step.id}.title`)}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-stone-dark">
                      {t(`steps.${step.id}.summary`)}
                    </p>
                    <ul className="mb-6 mt-5 space-y-1.5 text-sm">
                      {points.map((point) => (
                        <li key={point} className="flex gap-2.5">
                          <span aria-hidden="true" className="mt-2 h-px w-2.5 shrink-0 bg-ink/40" />
                          {point}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-auto border-t border-[var(--line-light)] pt-4 text-xs">
                      <span className="label block text-stone">{t("deliverableLabel")}</span>
                      <span className="mt-1 block font-medium">{t(`steps.${step.id}.deliverable`)}</span>
                    </p>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
