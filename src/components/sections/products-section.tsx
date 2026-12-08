"use client";

import Image from "next/image";
import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Rocket,
  Sparkles,
} from "lucide-react";
import { VENTURES } from "@/config/company";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { cn } from "@/lib/utils";

type SafaarScreen = "main" | "hotels";

export function ProductsSection() {
  const t = useTranslations("Products");
  const tPart = useTranslations("Partnership");
  const { openModal } = useContactModal();
  const [safaarScreen, setSafaarScreen] = useState<SafaarScreen>("main");

  const safaar = VENTURES[0]!;
  const baito = VENTURES[1]!;

  return (
    <section
      id="products"
      className="scroll-mt-24 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            badge={t("badge")}
            title={t("title")}
            titleHighlight={t("titleHighlight")}
            subtitle={t("subtitle")}
            align="left"
          />
        </Reveal>

        <div className="mt-12 space-y-6">
          {/* Row 1: Full-width Flagship Safaar Showcase */}
          <Reveal>
            <article className="bento-card grid overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--surface-elevated)] lg:grid-cols-12">
              {/* Interactive Browser Preview (7 cols) */}
              <div className="border-b border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 lg:col-span-7 lg:border-b-0 lg:border-r">
                <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] shadow-md">
                  {/* Browser chrome bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                      <span className="ml-2 rounded-md bg-[var(--surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-subtle)]">
                        safaar.uz
                      </span>
                    </div>

                    <div className="flex items-center rounded-full bg-[var(--surface-muted)] p-0.5">
                      <button
                        type="button"
                        onClick={() => setSafaarScreen("main")}
                        className={cn(
                          "cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all",
                          safaarScreen === "main"
                            ? "bg-[#065bf8] text-white"
                            : "text-[var(--text-muted)] hover:text-[var(--text)]"
                        )}
                      >
                        Home
                      </button>
                      <button
                        type="button"
                        onClick={() => setSafaarScreen("hotels")}
                        className={cn(
                          "cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all",
                          safaarScreen === "hotels"
                            ? "bg-[#065bf8] text-white"
                            : "text-[var(--text-muted)] hover:text-[var(--text)]"
                        )}
                      >
                        Hotels
                      </button>
                    </div>
                  </div>

                  <div className="relative aspect-[16/10] w-full bg-[var(--surface-muted)]">
                    <Image
                      src={
                        safaarScreen === "main"
                          ? "/images/safaar-main.jpg"
                          : "/images/safaar-hotels.jpg"
                      }
                      alt={`Safaar ${safaarScreen} interface`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              {/* Safaar Case Study Copy (5 cols) */}
              <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      {t("liveBadge")}
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-subtle)]">
                      {safaar.domainLabel}
                    </span>
                  </div>

                  <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#065bf8] dark:text-[#60a5fa]">
                    {t("items.safaar.tagline")}
                  </p>
                  <h3 className="mt-1.5 text-3xl font-black tracking-tight text-[var(--text)] sm:text-4xl">
                    {safaar.name}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                    {t("items.safaar.description")}
                  </p>

                  <div className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{t("items.safaar.highlight")}</span>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {safaar.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-8 border-t border-[var(--border)] pt-5">
                  <a
                    href={safaar.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-tactile inline-flex items-center gap-2 rounded-full bg-[#065bf8] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0047d4]"
                  >
                    <span>{t("visit")}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Row 2: Baito Bento (7 cols) + Venture Studio CTA Bento (5 cols) */}
          <div className="grid gap-6 lg:grid-cols-12">
            <Reveal delayMs={80} className="lg:col-span-7">
              <article className="bento-card flex h-full flex-col justify-between rounded-[2rem] border border-[var(--border)] bg-[var(--surface-elevated)] p-7 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#4f39f6] dark:text-[#818cf8]">
                        {t("items.baito.tagline")}
                      </p>
                      <h3 className="mt-1 text-3xl font-black tracking-tight text-[var(--text)]">
                        {baito.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        {t("liveBadge")}
                      </span>
                      <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]">
                        {baito.domainLabel}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                    {t("items.baito.description")}
                  </p>

                  {/* Baito Live Shift Preview Strip */}
                  <div className="mt-6 grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-2">
                    <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
                      <div>
                        <p className="text-xs font-bold text-[var(--text)]">
                          Event Barista · 6h
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[var(--text-subtle)]">
                          <MapPin className="h-3 w-3 text-[#4f39f6]" />
                          Registan Plaza
                        </p>
                      </div>
                      <span className="rounded-lg bg-[#065bf8] px-2.5 py-1 text-xs font-bold text-white">
                        250k
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
                      <div>
                        <p className="text-xs font-bold text-[var(--text)]">
                          Courier · Day Shift
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[var(--text-subtle)]">
                          <Sparkles className="h-3 w-3 text-emerald-500" />
                          AI Match 96%
                        </p>
                      </div>
                      <span className="rounded-lg bg-[#4f39f6] px-2.5 py-1 text-xs font-bold text-white">
                        320k
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-5">
                  <div className="flex flex-wrap items-center gap-2">
                    {baito.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <a
                    href={baito.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#065bf8] hover:text-[#0047d4] dark:text-[#60a5fa]"
                  >
                    <span>{t("visit")}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </article>
            </Reveal>

            {/* Right 5 cols: Venture Builder Cobalt Card */}
            <Reveal delayMs={140} className="lg:col-span-5">
              <article className="bento-card relative flex h-full flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#065bf8] via-[#1d4ed8] to-[#4f39f6] p-7 text-white shadow-[0_24px_60px_-20px_rgba(6,91,248,0.5)] sm:p-8">
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/15 blur-2xl"
                  aria-hidden="true"
                />

                <div className="relative z-10">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
                    <Rocket className="h-6 w-6 text-white" />
                  </div>

                  <p className="mt-5 text-xs font-bold uppercase tracking-wider text-blue-100">
                    {tPart("badge")}
                  </p>
                  <h3 className="mt-1.5 text-2xl font-black tracking-tight sm:text-3xl">
                    {tPart("title")}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-blue-100 sm:text-base">
                    {tPart("description")}
                  </p>
                </div>

                <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/20 pt-5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-100">
                    <CalendarClock className="h-4 w-4" />
                    MVP → Production
                  </span>

                  <button
                    type="button"
                    onClick={() => openModal("partnership")}
                    className="btn-tactile cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#065bf8] hover:bg-blue-50"
                  >
                    <span>{tPart("cta")}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
