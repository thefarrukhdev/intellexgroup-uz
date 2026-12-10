import { ViewTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { VENTURES } from "@/config/company";
import { BrowserFrame } from "@/components/work/browser-frame";
import { Reveal, SplitLines } from "@/components/ui/reveal";

export function WorkSection() {
  const t = useTranslations("Work");
  const products = useTranslations("Products");

  return (
    <section id="work" data-tone="light" className="bg-paper pb-28 text-ink sm:pb-40">
      <div className="shell">
        <header className="grid gap-6 border-t border-[var(--line-light)] pt-10 md:grid-cols-12">
          <p className="label text-stone-dark md:col-span-3">01 — {t("kicker")}</p>
          <div className="md:col-span-9">
            <SplitLines
              lines={[t("title")]}
              className="display max-w-[18ch] text-[clamp(2.25rem,5vw,4.5rem)]"
            />
            <p className="mt-5 max-w-xl text-base text-stone-dark">{t("subtitle")}</p>
          </div>
        </header>

        <div className="mt-20 space-y-28 sm:mt-28 sm:space-y-40">
          {VENTURES.map((venture, index) => (
            <article key={venture.id} className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-3">
                <div className="md:sticky md:top-24">
                  <p className="font-mono text-xs text-stone-dark">
                    {String(index + 1).padStart(2, "0")} / {String(VENTURES.length).padStart(2, "0")}
                  </p>
                  <h3 className="display mt-3 text-5xl sm:text-6xl">{venture.name}</h3>
                  <p className="mt-2 font-serif text-xl italic text-stone-dark">
                    {t(`items.${venture.id}.category`)}
                  </p>

                  <dl className="mt-8 space-y-4 border-t border-[var(--line-light)] pt-6 text-sm">
                    <div>
                      <dt className="label text-stone">{t("roleLabel")}</dt>
                      <dd className="mt-1">{t(`items.${venture.id}.role`)}</dd>
                    </div>
                    <div>
                      <dt className="label text-stone">{t("stackLabel")}</dt>
                      <dd className="mt-1">{products(`items.${venture.id}.stack`)}</dd>
                    </div>
                    <div>
                      <dt className="label text-stone">{t("scopeLabel")}</dt>
                      <dd className="mt-1 text-lapis">{products(`items.${venture.id}.highlight`)}</dd>
                    </div>
                  </dl>

                  <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
                    <Link href={`/work/${venture.id}`} className="link-draw">
                      {t("caseStudy")} →
                    </Link>
                    <a
                      href={venture.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-draw text-stone-dark"
                    >
                      {venture.domainLabel} ↗
                    </a>
                  </div>
                </div>
              </div>

              <div className="md:col-span-9">
                <Link
                  href={`/work/${venture.id}`}
                  aria-label={`${venture.name} — ${t("caseStudy")}`}
                  className="group block"
                >
                  <div className="scrub-open">
                    <ViewTransition name={`shot-${venture.id}`} share="morph" default="none">
                      <BrowserFrame
                        src={venture.screens[0].src}
                        alt={`${venture.name} — ${products(`screens.${venture.screens[0].key}`)}`}
                        domain={venture.domainLabel}
                        className="transition-transform duration-700 ease-out-quint group-hover:-translate-y-1"
                      />
                    </ViewTransition>
                  </div>
                </Link>

                <Reveal className="mt-6 grid gap-6 sm:grid-cols-12" delayMs={120}>
                  <p className="text-lg leading-relaxed sm:col-span-7">
                    {t(`items.${venture.id}.tagline`)}
                  </p>
                  <div className="sm:col-span-5">
                    <BrowserFrame
                      src={venture.screens[1].src}
                      alt={`${venture.name} — ${products(`screens.${venture.screens[1].key}`)}`}
                      domain={venture.domainLabel}
                      sizes="(min-width: 1024px) 28vw, 100vw"
                    />
                  </div>
                </Reveal>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
