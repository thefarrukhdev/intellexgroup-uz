"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { VENTURES, type VentureProduct } from "@/config/company";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

function VentureCard({ venture }: { venture: VentureProduct }) {
  const t = useTranslations("Products");
  const [screenIndex, setScreenIndex] = useState(0);
  const currentScreen = venture.screens[screenIndex] ?? venture.screens[0];

  return (
    <article className="flex flex-col">
      <div className="overflow-hidden rounded-xl border border-[#eaeaea] bg-[#fafafa]">
        <div className="relative aspect-[16/10] w-full bg-[#f3f3f3]">
          <Image
            src={currentScreen.src}
            alt={`${venture.name} — ${t(`screens.${currentScreen.key}`)}`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover object-top"
          />
        </div>

        <div className="flex items-center justify-between border-t border-[#eaeaea] bg-white px-4 py-2.5">
          <span className="text-xs font-medium text-[#888888]">
            {venture.domainLabel}
          </span>

          <div className="flex items-center gap-3">
            {venture.screens.map((screen, idx) => (
              <button
                key={screen.key}
                type="button"
                onClick={() => setScreenIndex(idx)}
                className={cn(
                  "cursor-pointer text-xs font-medium transition-colors",
                  idx === screenIndex
                    ? "text-[#111111]"
                    : "text-[#999999] hover:text-[#555555]"
                )}
              >
                {t(`screens.${screen.key}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold tracking-tight text-[#111111]">
            {venture.name}
          </h3>
          <a
            href={venture.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#065bf8] hover:text-[#0047d4]"
          >
            <span>{t("visit")}</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[#555555]">
          {t(`items.${venture.id}.description`)}
        </p>

        <p className="mt-3 text-xs font-medium text-[#888888]">
          {t(`items.${venture.id}.stack`)}
        </p>
      </div>
    </article>
  );
}

export function ProductsSection() {
  const t = useTranslations("Products");

  return (
    <section id="products" className="scroll-mt-20 border-t border-[#eaeaea] bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Reveal>
          <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#111111] sm:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-2 text-base text-[#555555]">{t("subtitle")}</p>
        </Reveal>

        <div className="mt-10 grid gap-10 md:grid-cols-2">
          {VENTURES.map((venture, idx) => (
            <Reveal key={venture.id} delayMs={idx * 60}>
              <VentureCard venture={venture} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
