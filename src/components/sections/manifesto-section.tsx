import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";

/**
 * Words brighten as the paragraph crosses the viewport (CSS scroll timeline).
 * Browsers without scroll-driven animations show the text at full contrast.
 */
export function ManifestoSection() {
  const t = useTranslations("Manifesto");
  const words = t("text").split(/\s+/);
  const last = Math.max(1, words.length - 1);

  return (
    <section data-tone="light" className="bg-paper py-28 text-ink sm:py-40">
      <div className="shell grid gap-10 md:grid-cols-12">
        <p className="label text-stone-dark md:col-span-3">{t("kicker")}</p>

        <div className="md:col-span-9">
          <p className="scrub-words display text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.12] tracking-[-0.025em]">
            {words.map((word, index) => (
              <span
                key={`${word}-${index}`}
                className="w"
                style={{ "--p": (index / last).toFixed(4) } as CSSProperties}
              >
                {word}{" "}
              </span>
            ))}
          </p>
          <p className="mt-10 font-serif text-xl italic text-stone-dark">— {t("signature")}</p>
        </div>
      </div>
    </section>
  );
}
