import { useTranslations } from "next-intl";
import { INFRASTRUCTURE_STACK, PROCESS_STEPS } from "@/config/company";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";

export function ProcessSection() {
  const t = useTranslations("Process");

  return (
    <section
      id="process"
      className="scroll-mt-20 border-b border-[var(--border)] bg-[var(--surface)] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            indexLabel={t("indexLabel")}
            title={t("title")}
            subtitle={t("subtitle")}
          />
        </Reveal>

        {/* 4-column hairline workflow table */}
        <Reveal delayMs={60}>
          <div className="mt-12 grid divide-y divide-[var(--border)] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
            {PROCESS_STEPS.map((step) => (
              <div key={step.id} className="flex flex-col justify-between p-6 sm:p-7">
                <div>
                  <span className="font-mono text-xs font-semibold text-[#065bf8] dark:text-[#60a5fa]">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-lg font-bold tracking-tight text-[var(--text)]">
                    {t(`steps.${step.id}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                    {t(`steps.${step.id}.desc`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Grounded Infrastructure & Payments Stack */}
        <Reveal delayMs={100}>
          <div className="mt-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6 sm:p-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-subtle)]">
              {t("infraTitle")}
            </p>

            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {INFRASTRUCTURE_STACK.map((item) => (
                <div key={item.label}>
                  <p className="text-xs font-semibold text-[var(--text-subtle)]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[var(--text)]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
