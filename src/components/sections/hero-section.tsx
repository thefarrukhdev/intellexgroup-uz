"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { COMPANY, INTEGRATIONS } from "@/config/company";
import { GLOBE_HUBS, WorldGlobe, type GlobeHubId } from "@/components/brand/world-globe";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { LogoLoop } from "@/components/ui/logo-loop";
import { Magnet } from "@/components/ui/magnet";
import { ParallaxLayer } from "@/components/ui/parallax";
import { StarBorder } from "@/components/ui/star-border";
import { cn } from "@/lib/utils";

export function HeroSection() {
  const t = useTranslations("Hero");
  const aboutT = useTranslations("About");
  const { openModal } = useContactModal();
  const [activeHub, setActiveHub] = useState<GlobeHubId>("samarkand");

  return (
    <section className="relative overflow-hidden bg-transparent">
      <div className="relative z-[1] mx-auto max-w-6xl px-4 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-32">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <ParallaxLayer speedY={-16}>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#71717a]">
                {t("eyebrow")}
              </p>

              <h1 className="mt-5 text-4xl font-bold tracking-[-0.035em] text-[#111111] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
                {t("titleBefore")}
                <span className="font-semibold text-[#065bf8]">
                  {t("titleEmphasis")}
                </span>
                {t("titleAfter")}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#555555] sm:text-lg">
                {t("description")}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Magnet>
                  <button
                    type="button"
                    onClick={() => openModal("web")}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#065bf8] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(6,91,248,0.45)] transition-all hover:bg-[#0047d4] active:scale-[0.98]"
                  >
                    <span>{t("ctaPrimary")}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Magnet>

                <StarBorder
                  as={Link}
                  href="/#products"
                  theme="light"
                  hover="reveal"
                  radius={8}
                  className="px-5 py-3.5 text-sm font-semibold"
                >
                  {t("ctaSecondary")}
                </StarBorder>
              </div>

              <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-[#eaeaea] pt-6 sm:grid-cols-3">
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#888888]">
                    {aboutT("legalNameLabel")}
                  </dt>
                  <dd className="mt-1 text-xs font-semibold text-[#111111]">
                    {COMPANY.legalShort}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#888888]">
                    {aboutT("tinLabel")}
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-semibold tabular-nums text-[#111111]">
                    {COMPANY.tin}
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#888888]">
                    Live
                  </dt>
                  <dd className="mt-1 flex items-center gap-2 text-xs font-semibold text-[#111111]">
                    <a
                      href="https://www.safaar.uz/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 hover:text-[#065bf8]"
                    >
                      <span>safaar.uz</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                    <span className="text-[#d4d4d8]">/</span>
                    <a
                      href="https://baito.uz/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 hover:text-[#065bf8]"
                    >
                      <span>baito.uz</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              </dl>
            </ParallaxLayer>
          </div>

          <div className="lg:col-span-6">
            <ParallaxLayer
              speedY={22}
              scaleRange={[1.02, 0.97]}
              rotateXRange={[3, -4]}
              className="mx-auto w-full max-w-[500px]"
            >
              <div className="relative">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke="#eaeaea"
                    strokeWidth="0.22"
                    strokeDasharray="1.2 1.6"
                  />
                  <ellipse
                    cx="50"
                    cy="50"
                    rx="48.5"
                    ry="15"
                    fill="none"
                    stroke="#065bf8"
                    strokeOpacity="0.16"
                    strokeWidth="0.22"
                    transform="rotate(-14 50 50)"
                  />
                </svg>

                <WorldGlobe focusHubId={activeHub} />
              </div>

              <div
                aria-label="Global connectivity nodes"
                className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-[#eaeaea] pt-3"
              >
                {GLOBE_HUBS.map((hub) => {
                  const selected = activeHub === hub.id;
                  return (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => setActiveHub(hub.id)}
                      className={cn(
                        "cursor-pointer font-mono text-[11px] uppercase tracking-[0.12em] transition-colors",
                        selected
                          ? "font-semibold text-[#065bf8]"
                          : "font-medium text-[#888888] hover:text-[#111111]",
                      )}
                    >
                      {hub.label}
                    </button>
                  );
                })}
              </div>
            </ParallaxLayer>
          </div>
        </div>
      </div>

      <div className="relative z-[1] border-t border-[#eaeaea] bg-white/80 backdrop-blur-[4px]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#888888]">
            {t("ecosystemLabel")}
          </span>
          <LogoLoop
            items={INTEGRATIONS}
            ariaLabel={t("ecosystemLabel")}
            className="min-w-0 flex-1"
          />
        </div>
      </div>
    </section>
  );
}
