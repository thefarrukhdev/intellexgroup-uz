"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { VENTURES, type VentureProduct } from "@/config/company";
import { ParallaxLayer } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { RubberSegment } from "@/components/ui/rubber-segment";
import { SectionHeader } from "@/components/ui/section-header";
import { TiltedCard } from "@/components/ui/tilted-card";
import { cn } from "@/lib/utils";

function VentureShowcaseRow({
  venture,
  index,
}: {
  venture: VentureProduct;
  index: number;
}) {
  const t = useTranslations("Products");
  const [activeKey, setActiveKey] = useState(venture.screens[0].key);
  const reverseDesktop = index % 2 === 1;

  const screenOptions = useMemo(
    () =>
      venture.screens.map((screen) => ({
        value: screen.key,
        label: t(`screens.${screen.key}`),
      })),
    [t, venture.screens],
  );

  const companionScreen =
    venture.screens.find((screen) => screen.key !== activeKey) ??
    venture.screens[1];

  return (
    <article
      className={cn(
        "grid items-center gap-10 lg:grid-cols-12 lg:gap-14",
        index > 0 && "border-t border-[#eaeaea] pt-16 sm:pt-20",
      )}
    >
      <div
        className={cn(
          "lg:col-span-5",
          reverseDesktop && "lg:order-2",
        )}
      >
        <ParallaxLayer speedY={14}>
          <Reveal variant="blur">
            <div className="flex items-center gap-3 font-mono text-xs font-medium text-[#71717a]">
              <span className="font-semibold text-[#065bf8]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span aria-hidden="true" className="text-[#d4d4d8]">
                /
              </span>
              <span>{venture.domainLabel}</span>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-4">
              <h3 className="text-3xl font-bold tracking-[-0.03em] text-[#111111]">
                {venture.name}
              </h3>

              <a
                href={venture.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#065bf8] transition-colors hover:text-[#0047d4]"
              >
                <span>{t("visit")}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-4 text-base leading-relaxed text-[#555555]">
              {t(`items.${venture.id}.description`)}
            </p>

            <dl className="mt-6 space-y-3 border-t border-[#eaeaea] pt-5 text-xs">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#888888]">
                  Stack
                </dt>
                <dd className="font-medium text-[#111111]">
                  {t(`items.${venture.id}.stack`)}
                </dd>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#888888]">
                  Scope
                </dt>
                <dd className="font-mono text-[11px] font-semibold text-[#065bf8]">
                  {t(`items.${venture.id}.highlight`)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex items-center justify-between border-t border-[#eaeaea] pt-5">
              <RubberSegment
                tone="light"
                options={screenOptions}
                value={activeKey}
                onChange={setActiveKey}
                ariaLabel={`${venture.name} screens`}
              />
            </div>
          </Reveal>
        </ParallaxLayer>
      </div>

      <div
        className={cn(
          "relative pb-6 sm:pb-10 lg:col-span-7",
          reverseDesktop && "lg:order-1",
        )}
      >
        <ParallaxLayer
          speedY={-18}
          rotateXRange={[4, -3]}
          scaleRange={[0.985, 1.005]}
        >
          <TiltedCard tone="light" maxTiltDeg={4} scale={1.008}>
            <div className="relative aspect-[16/10] w-full bg-[#f4f4f5]">
              {venture.screens.map((screen) => {
                const isActive = screen.key === activeKey;
                return (
                  <Image
                    key={screen.src}
                    src={screen.src}
                    alt={`${venture.name} — ${t(`screens.${screen.key}`)}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    aria-hidden={!isActive}
                    className={cn(
                      "object-cover object-top transition-opacity duration-300 ease-out",
                      isActive ? "opacity-100" : "pointer-events-none opacity-0",
                    )}
                  />
                );
              })}
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-[#eaeaea] bg-white px-4 py-2.5">
              <span className="font-mono text-[11px] font-medium text-[#71717a]">
                {venture.domainLabel} · {t(`screens.${activeKey}`)}
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#065bf8]">
                {t("visit")} ↗
              </span>
            </div>
          </TiltedCard>
        </ParallaxLayer>

        {/* Floating companion viewport creating multi-plane 3D parallax depth */}
        <ParallaxLayer
          speedY={-44}
          rotateYRange={reverseDesktop ? [3, -2] : [-3, 2]}
          className={cn(
            "pointer-events-auto z-10 hidden w-[42%] max-w-[260px] sm:block",
            "absolute bottom-0",
            reverseDesktop ? "-left-2 lg:-left-6" : "-right-2 lg:-right-6",
          )}
        >
          <button
            type="button"
            onClick={() => setActiveKey(companionScreen.key)}
            aria-label={`${venture.name} — ${t(`screens.${companionScreen.key}`)}`}
            className="group block w-full cursor-pointer overflow-hidden rounded-xl border border-[#eaeaea] bg-white text-left shadow-[0_24px_48px_-14px_rgba(17,17,17,0.18)] transition-all duration-300 hover:border-[#065bf8]/50 hover:-translate-y-0.5"
          >
            <div className="relative aspect-[16/10] w-full bg-[#f4f4f5]">
              <Image
                src={companionScreen.src}
                alt={`${venture.name} — ${t(`screens.${companionScreen.key}`)}`}
                fill
                sizes="260px"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex items-center justify-between border-t border-[#eaeaea] bg-white px-3 py-1.5">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#52525b]">
                {t(`screens.${companionScreen.key}`)}
              </span>
              <span className="font-mono text-[10px] font-semibold text-[#065bf8]">
                0{venture.screens.findIndex((s) => s.key === companionScreen.key) + 1}
              </span>
            </div>
          </button>
        </ParallaxLayer>
      </div>
    </article>
  );
}

export function ProductsSection() {
  const t = useTranslations("Products");

  return (
    <section
      id="products"
      className="scroll-mt-20 bg-transparent py-20 text-[#111111] sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeader
          tone="light"
          kicker={t("kicker")}
          titleBefore={t("titleBefore")}
          titleEmphasis={t("titleEmphasis")}
          titleAfter={t("titleAfter")}
          subtitle={t("subtitle")}
        />

        <div className="mt-14 space-y-16 sm:space-y-20">
          {VENTURES.map((venture, idx) => (
            <VentureShowcaseRow
              key={venture.id}
              venture={venture}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
