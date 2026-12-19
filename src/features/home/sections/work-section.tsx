import { ViewTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { VENTURES } from "@/content/ventures";
import { BrowserFrame } from "@/features/work/components/browser-frame";
import { coverTransitionName } from "@/features/work/transitions";
import { ExternalLink } from "@/components/ui/external-link";
import { MetaList } from "@/components/ui/meta-list";
import { PillLink } from "@/components/ui/pill";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";

export function WorkSection() {
  const t = useTranslations("Work");
  const locale = useLocale();

  return (
    // Sections are anchor targets that land flush with the viewport top, the floating header
    // sitting in their top padding. This one has none (it continues the manifesto on the same
    // paper), so it stops one header height short instead.
    <Section id="work" tone="light" className="scroll-mt-16 pb-28 sm:pb-40">
      <div className="shell">
        <SectionHeader
          kicker={t("kicker")}
          title={t("title")}
          subtitle={t("subtitle")}
          className="border-t border-[var(--line-light)] pt-10"
        />

        <div className="mt-20 space-y-28 sm:mt-28 sm:space-y-40">
          {VENTURES.map((venture) => {
            const [cover, detail] = venture.screens;
            const caseStudyHref = `/work/${venture.id}`;
            return (
              <article key={venture.id} className="grid gap-8 md:grid-cols-12">
                <div className="md:col-span-3">
                  <div className="md:sticky md:top-24">
                    <h3 className="text-5xl display sm:text-6xl">{venture.name}</h3>
                    <p className="mt-2 font-serif text-xl text-stone-dark italic">
                      {t(`items.${venture.id}.category`)}
                    </p>

                    <MetaList
                      className="mt-8 space-y-4 border-t border-[var(--line-light)] pt-6 text-sm"
                      items={[
                        { label: t("roleLabel"), value: t(`items.${venture.id}.role`) },
                        { label: t("stackLabel"), value: venture.stack },
                        {
                          label: t("scopeLabel"),
                          value: (
                            <span className="text-lapis">{t(`items.${venture.id}.scope`)}</span>
                          ),
                        },
                      ]}
                    />

                    <PillLink href={caseStudyHref} surface="light" size="md" arrow className="mt-8">
                      {t("caseStudy")}
                    </PillLink>
                    <div className="mt-5 text-sm font-medium">
                      <ExternalLink href={venture.url} arrow className="text-stone-dark">
                        {venture.domain}
                      </ExternalLink>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-9">
                  <Link
                    href={caseStudyHref}
                    // Starts with the words on screen, so voice control can activate it by reading them.
                    aria-label={`${venture.domain} ${t("openCaseStudy")} — ${venture.name}`}
                    className="group relative block"
                  >
                    <div className="scrub-open">
                      <ViewTransition
                        name={coverTransitionName(venture.id)}
                        share="morph"
                        default="none"
                      >
                        <BrowserFrame
                          src={cover.src[locale]}
                          alt={`${venture.name} — ${t(`screenNames.${cover.key}`)}`}
                          domain={venture.domain}
                          className="transition-transform duration-700 ease-out-quint group-hover:-translate-y-1"
                        />
                      </ViewTransition>
                    </div>
                    <span
                      aria-hidden="true"
                      className="absolute right-4 bottom-4 inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-paper shadow-lg transition-colors duration-300 group-hover:bg-lapis sm:right-6 sm:bottom-6"
                    >
                      {t("openCaseStudy")}
                      <span className="transition-transform duration-500 ease-out-quint group-hover:translate-x-1">
                        →
                      </span>
                    </span>
                  </Link>

                  <Reveal className="mt-6 grid gap-6 sm:grid-cols-12" delayMs={120}>
                    <p className="text-lg leading-relaxed sm:col-span-7">
                      {t(`items.${venture.id}.tagline`)}
                    </p>
                    <div className="sm:col-span-5">
                      <BrowserFrame
                        src={detail.src[locale]}
                        alt={`${venture.name} — ${t(`screenNames.${detail.key}`)}`}
                        domain={venture.domain}
                        sizes="(min-width: 1024px) 28vw, 100vw"
                      />
                    </div>
                  </Reveal>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
