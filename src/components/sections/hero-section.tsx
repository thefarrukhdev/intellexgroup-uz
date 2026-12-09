"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/config/company";
import { HalftoneGlobe } from "@/components/brand/halftone-globe";
import { useContactModal } from "@/components/providers/contact-modal-provider";

export function HeroSection() {
  const t = useTranslations("Hero");
  const { openModal } = useContactModal();

  return (
    <section className="relative overflow-hidden bg-[#08090c] text-white">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left 7 cols: Authoritative Editorial Display */}
          <div className="lg:col-span-7">
            <p className="font-mono-tech text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
              {t("eyebrow")}
            </p>

            <h1 className="mt-5 text-4xl font-bold tracking-[-0.035em] text-white sm:text-5xl lg:text-[4.1rem] lg:leading-[1.03]">
              {t("titleStart")}{" "}
              <span className="font-serif-editorial font-semibold italic text-[#60a5fa]">
                {t("titleAccent")}
              </span>{" "}
              {t("titleEnd")}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {t("description")}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => openModal("web")}
                className="btn-tactile cursor-pointer inline-flex items-center justify-center gap-2 rounded-lg bg-[#065bf8] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#0047d4] sm:text-base"
              >
                <span>{t("ctaPrimary")}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <Link
                href="/#products"
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white hover:border-white/30 hover:bg-white/[0.08] sm:text-base"
              >
                <span>{t("ctaSecondary")}</span>
              </Link>
            </div>

            {/* Grounded inline fact ledger */}
            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-6 sm:grid-cols-3">
              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-500">
                  {t("ledgerEntity")}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-200">
                  {COMPANY.legalShort}
                </p>
              </div>
              <div>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-500">
                  {t("ledgerTin")}
                </p>
                <p className="font-mono-tech mt-1 text-sm font-semibold text-slate-200">
                  {COMPANY.tin}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-500">
                  {t("ledgerProducts")}
                </p>
                <div className="mt-1 flex items-center gap-3 text-sm font-semibold text-white">
                  <a
                    href="https://www.safaar.uz/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 hover:text-[#60a5fa]"
                  >
                    safaar.uz
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <span className="text-slate-600">/</span>
                  <a
                    href="https://baito.uz/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 hover:text-[#60a5fa]"
                  >
                    baito.uz
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Interactive 3D Halftone Cobalt Globe */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl border border-white/10 bg-[#111319] p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-mono-tech text-[11px] font-medium text-slate-400">
                  SAMARKAND · 39.6542° N, 66.9597° E
                </span>
                <span className="font-mono-tech text-[11px] text-[#60a5fa]">
                  DRAG / TILT
                </span>
              </div>

              <HalftoneGlobe />

              <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono-tech text-[11px] text-slate-400">
                <span>UZUM · PAYME · CLICK · OFD</span>
                <span>UTC+5</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
