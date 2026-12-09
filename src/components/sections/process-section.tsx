import { useTranslations } from "next-intl";
import { INFRASTRUCTURE_STACK, PROCESS_STEPS } from "@/config/company";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";

export function ProcessSection() {
  const t = useTranslations("Process");

  return (
    <section
      id="process"
      className="scroll-mt-20 border-b border-[#0d0f14]/10 bg-[#efede6] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            indexLabel={t("indexLabel")}
            title={t("title")}
            subtitle={t("subtitle")}
          />
        </Reveal>

        <Reveal delayMs={60}>
          <div className="mt-12 grid divide-y divide-[#0d0f14]/10 overflow-hidden rounded-2xl border border-[#0d0f14]/10 bg-white sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
            {PROCESS_STEPS.map((step) => (
              <div key={step.id} className="flex flex-col justify-between p-6 sm:p-7">
                <div>
                  <span className="font-mono-tech text-xs font-semibold text-[#065bf8]">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-lg font-bold tracking-tight text-[#0d0f14]">
                    {t(`steps.${step.id}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4a5160]">
                    {t(`steps.${step.id}.desc`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <div className="mt-8 rounded-2xl border border-[#0d0f14]/10 bg-white p-6 sm:p-8">
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-[#6f7685]">
              {t("infraTitle")}
            </p>

            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {INFRASTRUCTURE_STACK.map((item) => (
                <div key={item.label}>
                  <p className="text-xs font-semibold text-[#6f7685]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#0d0f14]">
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
