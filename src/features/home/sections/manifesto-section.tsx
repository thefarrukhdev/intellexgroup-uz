import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/section";

/**
 * Words brighten as the paragraph crosses the viewport (CSS scroll timeline,
 * see `.scrub-words`). Without support the text is simply shown in full.
 */
export function ManifestoSection() {
  const t = useTranslations("Manifesto");
  const words = t("text").split(/\s+/);
  const last = Math.max(1, words.length - 1);

  return (
    <Section tone="light" className="py-28 sm:py-40">
      <div className="shell grid gap-10 md:grid-cols-12">
        <p className="label text-stone-dark md:col-span-3">{t("kicker")}</p>
        <div className="md:col-span-9">
          <p className="scrub-words text-[clamp(1.75rem,3.6vw,3.25rem)] display leading-[1.12] tracking-[-0.025em]">
            {words.map((word, index) => (
              <span
                key={index}
                className="w"
                style={{ "--p": (index / last).toFixed(4) } as CSSProperties}
              >
                {word}{" "}
              </span>
            ))}
          </p>
          <p className="mt-10 font-serif text-xl text-stone-dark italic">— {t("signature")}</p>
        </div>
      </div>
    </Section>
  );
}
