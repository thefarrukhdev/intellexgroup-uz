import { useTranslations } from "next-intl";
import { sectionNumber } from "@/config/navigation";
import { PROCESS_STEP_IDS } from "@/content/process";
import { DashList } from "@/components/ui/dash-list";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import { formatIndex } from "@/lib/format";

export function ProcessSection() {
  const t = useTranslations("Process");

  return (
    <Section id="process" tone="light" className="py-28 sm:py-40">
      <div className="shell">
        <SectionHeader
          number={sectionNumber("process")}
          kicker={t("kicker")}
          title={t("title")}
          subtitle={t("subtitle")}
        />

        <div className="relative mt-16 sm:mt-24">
          <div className="h-px w-full bg-[var(--line-light)]" />
          <div aria-hidden="true" className="scrub-rule absolute inset-x-0 top-0 h-px bg-lapis" />

          <ol className="grid md:grid-cols-4">
            {PROCESS_STEP_IDS.map((step, index) => (
              <li
                key={step}
                className="border-b border-[var(--line-light)] py-8 md:border-b-0 md:border-l md:px-6 md:first:border-l-0 md:first:pl-0"
              >
                <Reveal delayMs={index * 90} className="flex h-full flex-col">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-serif text-5xl leading-none text-lapis italic">
                      {formatIndex(index + 1)}
                    </span>
                    <span className="font-mono text-[0.6875rem] text-stone-dark">
                      {t(`steps.${step}.duration`)}
                    </span>
                  </div>
                  <h3 className="mt-8 text-xl font-medium tracking-[-0.02em]">
                    {t(`steps.${step}.title`)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-stone-dark">
                    {t(`steps.${step}.summary`)}
                  </p>
                  <DashList
                    items={t.raw(`steps.${step}.points`) as string[]}
                    className="mt-5 mb-6 space-y-1.5 text-sm"
                    markerClassName="bg-ink/40"
                  />
                  <p className="mt-auto border-t border-[var(--line-light)] pt-4 text-xs">
                    <span className="block label text-stone">{t("deliverableLabel")}</span>
                    <span className="mt-1 block font-medium">{t(`steps.${step}.deliverable`)}</span>
                  </p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}
