"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { VENTURES, type VentureProduct } from "@/config/company";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

function VenturePlate({ venture }: { venture: VentureProduct }) {
  const t = useTranslations("Products");
  const [screenIndex, setScreenIndex] = useState(0);
  const currentScreen = venture.screens[screenIndex] ?? venture.screens[0];

  return (
    <article className="grid overflow-hidden rounded-2xl border border-[#0d0f14]/10 bg-white shadow-[0_14px_40px_-24px_rgba(13,15,20,0.14)] lg:grid-cols-12">
      <div className="border-b border-[#0d0f14]/10 bg-[#efede6] p-4 sm:p-6 lg:col-span-7 lg:border-b-0 lg:border-r">
        <div className="overflow-hidden rounded-xl border border-[#0d0f14]/10 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0d0f14]/10 bg-[#f6f5f1] px-3.5 py-2">
            <span className="font-mono-tech text-xs font-medium text-[#4a5160]">
              {venture.domainLabel}
            </span>

            <div className="flex items-center divide-x divide-[#0d0f14]/10 overflow-hidden rounded-md border border-[#0d0f14]/10">
              {venture.screens.map((screen, idx) => (
                <button
                  key={screen.key}
                  type="button"
                  onClick={() => setScreenIndex(idx)}
                  className={cn(
                    "cursor-pointer px-2.5 py-1 text-[11px] font-semibold transition-colors",
                    idx === screenIndex
                      ? "bg-[#0d0f14] text-white"
                      : "bg-white text-[#4a5160] hover:text-[#0d0f14]"
                  )}
                >
                  {t(`screens.${screen.key}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="relative aspect-[16/10] w-full bg-[#e6e3da]">
            <Image
              src={currentScreen.src}
              alt={`${venture.name} — ${t(`screens.${currentScreen.key}`)}`}
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between border-b border-[#0d0f14]/10 pb-3">
            <span className="font-mono-tech text-xs font-semibold text-[#065bf8]">
              {venture.code} / {t(`items.${venture.id}.category`)}
            </span>
            <span className="font-mono-tech text-xs text-[#6f7685]">
              {venture.domainLabel}
            </span>
          </div>

          <h3 className="mt-5 text-2xl font-bold tracking-tight text-[#0d0f14] sm:text-3xl">
            {venture.name}
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-[#4a5160] sm:text-base">
            {t(`items.${venture.id}.description`)}
          </p>

          <p className="mt-4 border-l-2 border-[#065bf8] pl-3 text-xs font-medium text-[#0d0f14] sm:text-sm">
            {t(`items.${venture.id}.fact`)}
          </p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {venture.stack.map((tech) => (
              <span
                key={tech}
                className="font-mono-tech rounded-md border border-[#0d0f14]/10 bg-[#f6f5f1] px-2.5 py-1 text-[11px] font-medium text-[#4a5160]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-7 border-t border-[#0d0f14]/10 pt-5">
          <a
            href={venture.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#065bf8] hover:text-[#0047d4]"
          >
            <span>{t("visit")}</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </article>
  );
}

export function ProductsSection() {
  const t = useTranslations("Products");

  return (
    <section
      id="products"
      className="scroll-mt-20 border-b border-[#0d0f14]/10 bg-[#f6f5f1] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            indexLabel={t("indexLabel")}
            title={t("title")}
            subtitle={t("subtitle")}
          />
        </Reveal>

        <div className="mt-12 space-y-8">
          {VENTURES.map((venture, idx) => (
            <Reveal key={venture.id} delayMs={idx * 70}>
              <VenturePlate venture={venture} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
