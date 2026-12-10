import { useTranslations } from "next-intl";
import { INTEGRATION_GROUPS } from "@/content/integrations";
import { Section } from "@/components/ui/section";

export function StackSection() {
  const t = useTranslations("Stack");

  return (
    <Section tone="sand" className="py-24 sm:py-32">
      <div className="shell grid gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="label text-stone-dark">{t("kicker")}</p>
          <h2 className="mt-6 text-[clamp(1.75rem,3vw,2.75rem)] display">{t("title")}</h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-dark">{t("subtitle")}</p>
        </div>

        <dl className="grid grid-cols-1 border-t border-[var(--line-light)] sm:grid-cols-2 md:col-span-8">
          {INTEGRATION_GROUPS.map((group) => (
            <div
              key={group.id}
              className="flex flex-col gap-3 border-b border-[var(--line-light)] py-6 sm:odd:border-r sm:odd:pr-6 sm:even:pl-6"
            >
              <dt className="label text-stone-dark">{t(`groups.${group.id}`)}</dt>
              <dd className="flex flex-wrap gap-x-5 gap-y-1 text-lg font-medium tracking-[-0.01em]">
                {group.items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
