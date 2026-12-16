import { useTranslations } from "next-intl";
import { INTEGRATION_GROUPS } from "@/content/integrations";
import { Orbit } from "@/components/motion/orbit";
import { Section } from "@/components/ui/section";

export function StackSection() {
  const t = useTranslations("Stack");

  // Sizes are in container units (cqh) of the chip itself, so the text shrinks with the
  // chip as the orbit scales to its box and recedes, instead of being clipped.
  const chips = INTEGRATION_GROUPS.flatMap((group) =>
    group.items.map((item) => (
      <div
        key={item}
        className="[container-type:size] h-full w-full rounded-full border border-[var(--line-light)] bg-paper shadow-[0_10px_24px_rgba(10,11,14,0.1)]"
      >
        <div className="flex h-full flex-col justify-center px-[26cqh]">
          <span className="truncate [font-family:var(--font-mono)] text-[15cqh] leading-none tracking-[0.08em] text-stone-dark uppercase">
            {t(`groups.${group.id}`)}
          </span>
          <span className="mt-[5cqh] truncate text-[24cqh] leading-[1.15] font-medium tracking-[-0.01em]">
            {item}
          </span>
        </div>
      </div>
    )),
  );

  return (
    <Section tone="sand" className="py-24 sm:py-32">
      <div className="shell grid gap-12 md:grid-cols-12 md:items-center">
        <div className="md:col-span-4">
          <p className="label text-stone-dark">{t("kicker")}</p>
          <h2 className="mt-6 text-[clamp(1.75rem,3vw,2.75rem)] display">{t("title")}</h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-dark">{t("subtitle")}</p>
        </div>

        <div className="md:col-span-8">
          {/* Wide screens get the orbit; the list below stays as the real content for
              everyone else (phones see it, assistive tech and crawlers read it). */}
          <Orbit
            items={chips}
            radiusX={520}
            radiusY={150}
            itemWidth={200}
            itemHeight={72}
            depth={0.35}
            className="hidden md:block"
          />

          <dl className="grid grid-cols-1 border-t border-[var(--line-light)] sm:grid-cols-2 md:sr-only">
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
      </div>
    </Section>
  );
}
