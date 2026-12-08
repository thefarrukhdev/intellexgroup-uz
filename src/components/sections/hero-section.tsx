"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { STATS } from "@/config/company";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { cn } from "@/lib/utils";

type DeckTab = "safaar" | "baito" | "studio";

export function HeroSection() {
  const t = useTranslations("Hero");
  const tStats = useTranslations("Stats");
  const tProducts = useTranslations("Products");
  const { openModal } = useContactModal();

  const cycleWords = t.raw("cycleWords") as string[];
  const [wordIndex, setWordIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<DeckTab>("safaar");

  useEffect(() => {
    if (!cycleWords || cycleWords.length <= 1) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % cycleWords.length);
    }, 2600);

    return () => window.clearInterval(timer);
  }, [cycleWords]);

  return (
    <section className="relative overflow-hidden pt-10 pb-20 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28">
      {/* Subtle architectural dot canvas + radial accent */}
      <div
        className="bg-dot-matrix pointer-events-none absolute inset-0 opacity-65"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 -top-28 h-[480px] w-[480px] rounded-full bg-[#065bf8]/12 blur-[120px] dark:bg-[#065bf8]/24"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[var(--bg)]/30 to-[var(--bg)]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left 7 cols: Asymmetric Editorial Display */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text)] shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[#065bf8] animate-pulse" />
              <span>{t("badge")}</span>
            </div>

            <h1 className="mt-6 text-4xl font-black tracking-[-0.035em] text-[var(--text)] sm:text-5xl lg:text-[4rem] lg:leading-[1.04]">
              <span className="block">{t("titleLine1")}</span>
              <span className="mt-1 block bg-gradient-to-r from-[#065bf8] via-[#2563eb] to-[#4f39f6] bg-clip-text text-transparent dark:from-[#60a5fa] dark:via-[#3b82f6] dark:to-[#818cf8]">
                {t("titleLine2")}
              </span>
            </h1>

            {cycleWords?.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2.5 text-sm font-medium text-[var(--text-muted)] sm:text-base">
                <Sparkles className="h-4 w-4 text-[#065bf8] dark:text-[#60a5fa]" />
                <span className="relative inline-flex h-8 items-center overflow-hidden rounded-full border border-[#065bf8]/25 bg-[var(--brand-soft)] px-4 font-bold text-[#065bf8] dark:text-[#60a5fa]">
                  {cycleWords.map((word, idx) => (
                    <span
                      key={word}
                      className={cn(
                        "transition-all duration-500",
                        idx === wordIndex
                          ? "opacity-100 translate-y-0"
                          : "pointer-events-none absolute opacity-0 translate-y-3"
                      )}
                    >
                      {word}
                    </span>
                  ))}
                </span>
              </div>
            )}

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              {t("description")}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => openModal("web")}
                className="btn-tactile cursor-pointer inline-flex items-center justify-center gap-2 rounded-full bg-[#065bf8] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(6,91,248,0.55)] hover:bg-[#0047d4] sm:text-base"
              >
                <span>{t("ctaPrimary")}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <Link
                href="/#products"
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-7 py-3.5 text-sm font-semibold text-[var(--text)] hover:border-[#065bf8]/40 hover:text-[#065bf8] dark:hover:text-[#60a5fa] sm:text-base"
              >
                <span>{t("ctaSecondary")}</span>
              </Link>
            </div>

            {/* Integrated tonal metrics strip */}
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STATS.map((stat) => (
                <div
                  key={stat.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/90 px-4 py-3.5 shadow-xs"
                >
                  <div className="text-2xl font-black tracking-tight text-[var(--text)] tabular-nums sm:text-3xl">
                    {stat.value}
                    <span className="text-[#065bf8] dark:text-[#60a5fa]">
                      {stat.suffix}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] font-semibold leading-tight text-[var(--text-subtle)]">
                    {tStats(stat.id)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 cols: Interactive Obsidian Studio Deck */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] border border-slate-800/80 bg-[#090e1b] p-5 text-slate-100 shadow-[0_32px_70px_-24px_rgba(6,91,248,0.45)] sm:p-6">
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#065bf8]/25 blur-3xl"
                aria-hidden="true"
              />

              {/* Deck top bar */}
              <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold tracking-wider uppercase text-slate-300">
                    INTELLEX · STUDIO DECK
                  </span>
                </div>

                {/* Switcher Tabs */}
                <div
                  role="tablist"
                  aria-label="Studio Deck"
                  className="flex items-center rounded-full bg-white/5 p-1"
                >
                  {(["safaar", "baito", "studio"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab}
                      onClick={() => setActiveTab(tab)}
                      className={cn(
                        "cursor-pointer rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide transition-all",
                        activeTab === tab
                          ? "bg-[#065bf8] text-white shadow-xs"
                          : "text-slate-400 hover:text-white"
                      )}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Deck Panel Content */}
              <div className="relative z-10 mt-5 min-h-[320px]">
                {activeTab === "safaar" && (
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
                      <Image
                        src="/images/safaar-main.jpg"
                        alt="Safaar booking platform interface"
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover object-top"
                      />
                      <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        safaar.uz · {tProducts("liveBadge")}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                      <div>
                        <div className="text-xs font-bold text-blue-400">
                          {tProducts("items.safaar.tagline")}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-300">
                          Next.js 15 · NestJS · Uzum · Payme · Click
                        </div>
                      </div>
                      <a
                        href="https://www.safaar.uz/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Visit Safaar"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#065bf8] text-white hover:bg-[#0047d4]"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                )}

                {activeTab === "baito" && (
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1 text-indigo-300">
                          <MapPin className="h-3.5 w-3.5" />
                          Samarqand · Live Geo-Match
                        </span>
                        <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-emerald-300">
                          AI Match 96%
                        </span>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-white">
                            Event Barista · 6h Shift
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Registan Plaza · Instant Payout
                          </div>
                        </div>
                        <span className="rounded-lg bg-[#065bf8] px-2.5 py-1 text-xs font-bold text-white">
                          250k UZS
                        </span>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-white">
                            Warehouse Assistant · Day
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Logistics Hub · Verified
                          </div>
                        </div>
                        <span className="rounded-lg bg-[#4f39f6] px-2.5 py-1 text-xs font-bold text-white">
                          320k UZS
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                      <div>
                        <div className="text-xs font-bold text-indigo-300">
                          {tProducts("items.baito.tagline")}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-300">
                          React · TypeScript · Geo-Map · Gemini AI
                        </div>
                      </div>
                      <a
                        href="https://baito.uz/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Visit Baito"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4f39f6] text-white hover:opacity-90"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                )}

                {activeTab === "studio" && (
                  <div className="flex h-full flex-col justify-between gap-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                        <Cpu className="h-5 w-5 text-blue-400" />
                        <div className="mt-3 text-lg font-extrabold text-white">
                          AI &amp; Agents
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          Workflow automation &amp; custom RAG
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                        <Layers className="h-5 w-5 text-indigo-400" />
                        <div className="mt-3 text-lg font-extrabold text-white">
                          ERP &amp; CRM
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          Finance, warehouse &amp; sales control
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                        <ShieldCheck className="h-4 w-4" />
                        <span>{t("trustNote")}</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300">
                          <Terminal className="h-3.5 w-3.5 text-blue-400" />
                          TypeScript · Strict · 99+ Lighthouse
                        </span>
                        <button
                          type="button"
                          onClick={() => openModal("automation")}
                          className="cursor-pointer text-xs font-bold text-blue-400 hover:text-blue-300"
                        >
                          {t("ctaPrimary")} →
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
