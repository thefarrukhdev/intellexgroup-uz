"use client";

import { useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { GirihField } from "@/components/girih/girih-field";
import { SplitLines } from "@/components/ui/reveal";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { scrollToTarget } from "@/components/motion/smooth-scroll";
import { COMPANY, VENTURES } from "@/config/company";

export function HeroSection() {
  const t = useTranslations("Hero");
  const { openModal } = useContactModal();
  const readoutRef = useRef<HTMLSpanElement>(null);
  const lines = t.raw("lines") as string[];

  // Written straight to the DOM: no React re-render per frame.
  const onReadout = useCallback((text: string) => {
    if (readoutRef.current) readoutRef.current.textContent = text;
  }, []);

  const toWork = () => {
    const el = document.getElementById("work");
    if (el) scrollToTarget(el, -64);
  };

  return (
    <section
      data-tone="dark"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-paper"
    >
      <GirihField className="-z-10" onReadout={onReadout} />

      <div className="shell flex flex-1 flex-col justify-end pb-10 pt-32 sm:pb-14">
        <p className="label flex items-center gap-3 text-paper/60">
          <span aria-hidden="true" className="h-px w-8 bg-lapis-bright" />
          {t("eyebrow")}
        </p>

        <SplitLines
          as="h1"
          lines={lines}
          accentLine={1}
          delayMs={250}
          className="display mt-6 max-w-[14ch] text-[clamp(2.9rem,8.4vw,8.25rem)]"
        />

        <div className="mt-10 grid gap-8 md:grid-cols-12 md:items-end">
          <p className="max-w-md text-base leading-relaxed text-paper/70 md:col-span-5 md:text-lg">
            {t("description")}
          </p>

          <div className="flex flex-wrap gap-3 md:col-span-7 md:justify-end">
            <button
              type="button"
              onClick={() => openModal("web")}
              className="group inline-flex h-12 cursor-pointer items-center gap-3 rounded-full bg-paper pl-6 pr-2 text-sm font-medium text-ink transition-colors hover:bg-lapis-bright hover:text-paper"
            >
              {t("ctaPrimary")}
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-paper transition-transform duration-500 ease-out-quint group-hover:translate-x-0.5 group-hover:bg-paper group-hover:text-ink"
              >
                →
              </span>
            </button>
            <button
              type="button"
              onClick={toWork}
              className="inline-flex h-12 cursor-pointer items-center rounded-full border border-paper/25 px-6 text-sm font-medium transition-colors hover:border-paper hover:bg-paper/5"
            >
              {t("ctaSecondary")}
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--line-dark)]">
        <dl className="shell grid grid-cols-2 gap-y-4 py-5 text-xs md:grid-cols-4">
          <div>
            <dt className="label text-paper/40">{t("metaEntity")}</dt>
            <dd className="mt-1 text-paper/85">{COMPANY.legalShort}</dd>
          </div>
          <div>
            <dt className="label text-paper/40">{t("metaFounded")}</dt>
            <dd className="mt-1 text-paper/85">
              {COMPANY.founded} · {COMPANY.city}
            </dd>
          </div>
          <div>
            <dt className="label text-paper/40">{t("metaLive")}</dt>
            <dd className="mt-1 flex gap-3 text-paper/85">
              {VENTURES.map((venture) => (
                <a
                  key={venture.id}
                  href={venture.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-draw"
                >
                  {venture.domainLabel} ↗
                </a>
              ))}
            </dd>
          </div>
          <div className="hidden md:block md:text-right">
            <dt className="label text-paper/40">{t("readoutLabel")}</dt>
            <dd className="mt-1 font-mono text-paper/85">
              <span ref={readoutRef} aria-hidden="true">
                r/R 0.765 · {"{8/2}"}
              </span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
