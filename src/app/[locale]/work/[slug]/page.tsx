import type { Metadata } from "next";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { resolveLocale, setPageLocale, type LocalePageProps } from "@/i18n/page-props";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { VENTURE_IDS, getVentureWithNext, isVentureId } from "@/content/ventures";
import { GirihPattern } from "@/features/girih/girih-pattern";
import { BrowserFrame } from "@/features/work/components/browser-frame";
import { CaseStudyContact } from "@/features/work/components/case-study-contact";
import { ScrollShowcase } from "@/features/work/components/scroll-showcase";
import { coverTransitionName } from "@/features/work/transitions";
import { MetaList } from "@/components/ui/meta-list";
import { Reveal, SplitLines } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { formatIndex } from "@/lib/format";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo";
import { productJsonLd } from "@/lib/structured-data";

type CaseStudyPageProps = LocalePageProps<{ slug: string }>;

interface Feature {
  title: string;
  body: string;
}

interface Layer {
  layer: string;
  tech: string;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => VENTURE_IDS.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const [locale, { slug }] = await Promise.all([resolveLocale(params), params]);
  if (!isVentureId(slug)) notFound();
  const { venture } = getVentureWithNext(slug);
  const t = await getTranslations({ locale, namespace: "Work" });
  return pageMetadata({
    locale,
    path: `/work/${slug}`,
    title: `${venture.name} — ${t(`items.${slug}.category`)}`,
    description: t(`items.${slug}.metaDescription`),
    type: "article",
  });
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const [locale, { slug }] = await Promise.all([setPageLocale(params), params]);
  if (!isVentureId(slug)) notFound();

  const { venture, next } = getVentureWithNext(slug);
  const [cover] = venture.screens;
  const t = await getTranslations("Work");
  const features = t.raw(`items.${slug}.features`) as Feature[];
  const layers = t.raw(`items.${slug}.architecture`) as Layer[];

  const meta = [
    { label: t("categoryLabel"), value: t(`items.${slug}.category`) },
    { label: t("roleLabel"), value: t(`items.${slug}.role`) },
    { label: t("stackLabel"), value: venture.stack },
    { label: t("scopeLabel"), value: t(`items.${slug}.scope`) },
  ];

  return (
    <article>
      <JsonLd
        data={productJsonLd({
          locale,
          id: venture.id,
          name: venture.name,
          productUrl: venture.url,
          category: venture.category,
          description: t(`items.${slug}.tagline`),
          features: features.map((feature) => feature.title),
          screenshots: venture.screens.map((screen) => screen.src[locale]),
          workLabel: t("kicker"),
        })}
      />
      <Section
        as="header"
        tone="dark"
        className="relative isolate flex min-h-svh flex-col justify-center overflow-hidden pt-32 pb-16 sm:pt-40"
      >
        <GirihPattern
          className="-z-10 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] text-paper"
          strokeOpacity={0.1}
          interlaceOpacity={0.04}
        />
        <div className="shell w-full">
          <Link href="/#work" className="link-draw label text-paper/60">
            ← {t("back")}
          </Link>
          <p className="mt-12 label text-stone">{venture.domain}</p>
          <SplitLines
            as="h1"
            lines={[venture.name]}
            className="mt-4 text-[clamp(4rem,14vw,12rem)] display"
          />
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-pretty text-paper/80 sm:text-2xl">
            {t(`items.${slug}.tagline`)}
          </p>
          <MetaList
            surface="dark"
            items={meta}
            className="mt-14 grid grid-cols-2 gap-6 border-t border-[var(--line-dark)] pt-6 text-sm md:grid-cols-4"
          />
        </div>

        {/* On short screens (landscape phones, small laptops) the cover narrows so that it
            fits; taller screens keep it at full width. */}
        <div className="shell mt-14 [@media(max-height:50rem)]:max-w-[max(20rem,calc((100svh-8rem)/0.65))]">
          <ViewTransition name={coverTransitionName(venture.id)} share="morph" default="none">
            <BrowserFrame
              src={cover.src[locale]}
              alt={`${venture.name} — ${t(`screenNames.${cover.key}`)}`}
              domain={venture.domain}
              surface="dark"
              priority
              sizes="(min-width: 1408px) 1312px, 100vw"
            />
          </ViewTransition>
        </div>
      </Section>

      <Section tone="light" className="py-24 sm:py-32">
        <div className="shell grid gap-16 md:grid-cols-12">
          {(["challenge", "approach"] as const).map((part, partIndex) => (
            <div
              key={part}
              className={partIndex === 0 ? "md:col-span-5" : "md:col-span-6 md:col-start-7"}
            >
              <p className="label text-stone-dark">{t(part)}</p>
              <Reveal delayMs={partIndex * 120}>
                <p className="mt-6 text-xl leading-relaxed tracking-[-0.01em]">
                  {t(`items.${slug}.${part}`)}
                </p>
              </Reveal>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="light" className="pb-24 sm:pb-32">
        <div className="shell">
          <p className="border-t border-[var(--line-light)] pt-8 label text-stone-dark">
            {t("features")}
          </p>
          <ol className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, featureIndex) => (
              <li key={feature.title} className="border-t border-[var(--line-light)] py-6">
                <Reveal delayMs={featureIndex * 80}>
                  <span className="font-serif text-3xl text-lapis italic">
                    {formatIndex(featureIndex + 1)}
                  </span>
                  <h2 className="mt-6 text-lg font-medium tracking-[-0.015em]">{feature.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-stone-dark">{feature.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section tone="sand" className="py-24 sm:py-32">
        <div className="shell">
          <p className="label text-stone-dark">{t("inside")}</p>
          <div className="mt-10">
            <ScrollShowcase
              src={venture.tall.src[locale]}
              alt={`${venture.name} — ${t(`screenNames.${cover.key}`)}`}
              domain={venture.domain}
              width={venture.tall.width}
              height={venture.tall.height}
            />
          </div>
        </div>
      </Section>

      <Section tone="dark" className="py-24 sm:py-32">
        <div className="shell grid gap-12 md:grid-cols-12">
          <p className="label text-stone md:col-span-4">{t("architecture")}</p>
          <ol className="md:col-span-8">
            {layers.map((layer, layerIndex) => (
              <li
                key={layer.layer}
                className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-[var(--line-dark)] py-6 last:border-b sm:grid-cols-[2.5rem_12rem_1fr]"
              >
                <span className="font-mono text-xs text-stone">L{layerIndex + 1}</span>
                <span className="text-lg font-medium">{layer.layer}</span>
                <span className="col-start-2 font-mono text-sm text-paper/65 sm:col-start-3">
                  {layer.tech}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section tone="light" className="py-24 sm:py-32">
        <div className="shell">
          <p className="label text-stone-dark">{t("screens")}</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {venture.screens.map((screen) => (
              <div key={screen.key} className="scrub-open">
                <BrowserFrame
                  src={screen.src[locale]}
                  alt={`${venture.name} — ${t(`screenNames.${screen.key}`)}`}
                  domain={venture.domain}
                  sizes="(min-width: 768px) 50vw, 100vw"
                />
              </div>
            ))}
          </div>

          <div className="mt-20 grid gap-10 border-t border-[var(--line-light)] pt-10 md:grid-cols-2">
            <CaseStudyContact
              title={t("discussTitle")}
              cta={t("discussCta")}
              visitLabel={t("visit")}
              url={venture.url}
            />
            {next.id !== venture.id ? (
              <Link href={`/work/${next.id}`} className="group block md:text-right">
                <span className="label text-stone-dark">{t("next")}</span>
                <span className="mt-3 block text-6xl display transition-colors group-hover:text-lapis sm:text-7xl">
                  {next.name} →
                </span>
              </Link>
            ) : null}
          </div>
        </div>
      </Section>
    </article>
  );
}
