import type { Metadata } from "next";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { SITE_URL, VENTURES, VENTURE_IDS, isVentureId } from "@/config/company";
import { GirihPattern } from "@/components/girih/girih-pattern";
import { BrowserFrame } from "@/components/work/browser-frame";
import { CaseStudyContact } from "@/components/work/case-study-contact";
import { Reveal, SplitLines } from "@/components/ui/reveal";

interface CaseStudyPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

interface Feature {
  title: string;
  body: string;
}

interface Layer {
  layer: string;
  tech: string;
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    VENTURE_IDS.map((slug) => ({ locale, slug })),
  );
}

export const dynamicParams = false;

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale) || !isVentureId(slug)) return {};
  const venture = VENTURES.find((item) => item.id === slug);
  if (!venture) return {};

  const t = await getTranslations({ locale, namespace: "Work" });
  const title = `${venture.name} — ${t(`items.${slug}.category`)}`;
  const description = t(`items.${slug}.tagline`);

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/${locale}/work/${slug}`,
      languages: Object.fromEntries(
        routing.locales.map((loc) => [loc, `${SITE_URL}/${loc}/work/${slug}`]),
      ),
    },
    openGraph: { title, description, type: "article" },
  };
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { locale, slug } = await params;
  if (!isVentureId(slug)) notFound();
  setRequestLocale(locale);

  const index = VENTURES.findIndex((item) => item.id === slug);
  const venture = VENTURES[index];
  if (!venture) notFound();
  const next = VENTURES[(index + 1) % VENTURES.length];

  const t = await getTranslations("Work");
  const products = await getTranslations("Products");
  const features = t.raw(`items.${slug}.features`) as Feature[];
  const layers = t.raw(`items.${slug}.architecture`) as Layer[];

  const meta = [
    { label: t("categoryLabel"), value: t(`items.${slug}.category`) },
    { label: t("roleLabel"), value: t(`items.${slug}.role`) },
    { label: t("stackLabel"), value: products(`items.${slug}.stack`) },
    { label: t("scopeLabel"), value: products(`items.${slug}.highlight`) },
  ];

  return (
    <article>
      <header data-tone="dark" className="relative isolate overflow-hidden bg-ink pb-16 pt-32 text-paper sm:pt-40">
        <GirihPattern
          className="-z-10 text-paper [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
          strokeOpacity={0.1}
          interlaceOpacity={0.04}
        />
        <div className="shell">
          <Link href="/#work" className="label link-draw text-paper/60">
            ← {t("back")}
          </Link>
          <p className="label mt-12 text-stone">
            {String(index + 1).padStart(2, "0")} — {venture.domainLabel}
          </p>
          <SplitLines
            as="h1"
            lines={[venture.name]}
            className="display mt-4 text-[clamp(4rem,14vw,12rem)]"
          />
          <p className="mt-6 max-w-2xl font-serif text-2xl italic leading-snug text-paper/80 sm:text-3xl">
            {t(`items.${slug}.tagline`)}
          </p>

          <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-[var(--line-dark)] pt-6 text-sm md:grid-cols-4">
            {meta.map((item) => (
              <div key={item.label}>
                <dt className="label text-stone">{item.label}</dt>
                <dd className="mt-2 text-paper/85">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="shell mt-14">
          <ViewTransition name={`shot-${venture.id}`} share="morph" default="none">
            <BrowserFrame
              src={venture.screens[0].src}
              alt={`${venture.name} — ${products(`screens.${venture.screens[0].key}`)}`}
              domain={venture.domainLabel}
              tone="dark"
              priority
              sizes="(min-width: 1408px) 1312px, 100vw"
            />
          </ViewTransition>
        </div>
      </header>

      <section data-tone="light" className="bg-paper py-24 text-ink sm:py-32">
        <div className="shell grid gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="label text-stone-dark">{t("challenge")}</p>
            <Reveal>
              <p className="mt-6 text-xl leading-relaxed tracking-[-0.01em]">
                {t(`items.${slug}.challenge`)}
              </p>
            </Reveal>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <p className="label text-stone-dark">{t("approach")}</p>
            <Reveal delayMs={120}>
              <p className="mt-6 text-xl leading-relaxed tracking-[-0.01em]">
                {t(`items.${slug}.approach`)}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section data-tone="light" className="bg-paper pb-24 text-ink sm:pb-32">
        <div className="shell">
          <p className="label border-t border-[var(--line-light)] pt-8 text-stone-dark">
            {t("features")}
          </p>
          <ol className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, featureIndex) => (
              <li key={feature.title} className="border-t border-[var(--line-light)] py-6">
                <Reveal delayMs={featureIndex * 80}>
                  <span className="font-serif text-3xl italic text-lapis">
                    {String(featureIndex + 1).padStart(2, "0")}
                  </span>
                  <h2 className="mt-6 text-lg font-medium tracking-[-0.015em]">{feature.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-stone-dark">{feature.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section data-tone="dark" className="bg-ink py-24 text-paper sm:py-32">
        <div className="shell grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="label text-stone">{t("architecture")}</p>
          </div>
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
      </section>

      <section data-tone="light" className="bg-paper py-24 text-ink sm:py-32">
        <div className="shell">
          <p className="label text-stone-dark">{t("screens")}</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {venture.screens.map((screen) => (
              <div key={screen.key} className="scrub-open">
                <BrowserFrame
                  src={screen.src}
                  alt={`${venture.name} — ${products(`screens.${screen.key}`)}`}
                  domain={venture.domainLabel}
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
            {next && next.id !== venture.id ? (
              <Link href={`/work/${next.id}`} className="group block md:text-right">
                <span className="label text-stone-dark">{t("next")}</span>
                <span className="display mt-3 block text-6xl transition-colors group-hover:text-lapis sm:text-7xl">
                  {next.name} →
                </span>
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    </article>
  );
}
