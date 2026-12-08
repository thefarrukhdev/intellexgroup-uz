import Image from "next/image";
import { useTranslations } from "next-intl";
import { CheckCircle2, MapPin, ShieldCheck, Zap, Headphones } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";

export function AboutSection() {
  const t = useTranslations("About");

  const highlights = [
    { key: "exp", Icon: Zap },
    { key: "speed", Icon: ShieldCheck },
    { key: "support", Icon: Headphones },
  ] as const;

  return (
    <section
      id="about"
      className="relative scroll-mt-24 overflow-hidden bg-[var(--bg)] py-24 sm:py-28"
    >
      <div
        className="pointer-events-none absolute -right-32 top-24 h-80 w-80 rounded-full bg-[#065bf8]/10 blur-[100px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <SectionHeading
              badge={t("badge")}
              title={t("title")}
              align="left"
            />

            <div className="mt-6 space-y-4 text-base leading-relaxed text-[var(--text-muted)]">
              <p>{t("p1")}</p>
              <p>{t("p2")}</p>
              <p className="font-medium text-[var(--text)]">{t("p3")}</p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {highlights.map(({ key, Icon }) => (
                <div
                  key={key}
                  className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 text-xs font-semibold text-[var(--text)]"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#065bf8] dark:text-[#60a5fa]" />
                  <span>{t(`values.${key}`)}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delayMs={100} className="lg:col-span-6">
            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-muted)] shadow-xl">
                <Image
                  src="/images/about-section-photo.jpg"
                  alt="INTELLEX engineering team collaborating"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-slate-950/75 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                  <MapPin className="h-3.5 w-3.5 text-[#60a5fa]" />
                  <span>{t("locationLabel")}</span>
                </div>
              </div>

              {/* Floating guarantee badge */}
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 shadow-lg sm:absolute sm:-bottom-6 sm:right-6 sm:mt-0 sm:max-w-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold leading-snug text-[var(--text)]">
                  {t("qualityBadge")}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
