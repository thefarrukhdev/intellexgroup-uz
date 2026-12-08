"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, Send } from "lucide-react";
import { COMPANY } from "@/config/company";
import { SERVICE_TOPICS } from "@/lib/contact-schema";
import { Reveal } from "@/components/ui/reveal";
import { useContactModal } from "@/components/providers/contact-modal-provider";

export function PartnershipSection() {
  const t = useTranslations("Partnership");
  const tModal = useTranslations("ContactModal");
  const { openModal } = useContactModal();

  return (
    <section id="partnership" className="scroll-mt-24 pb-24 pt-12 sm:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.25rem] border border-[var(--border)] bg-[var(--surface-elevated)] p-8 shadow-sm sm:p-12 lg:p-14">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#065bf8]/20 bg-[var(--brand-soft)] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#065bf8] dark:text-[#60a5fa]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#065bf8] animate-pulse" />
                  {t("badge")}
                </span>

                <h2 className="mt-5 text-3xl font-black tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl">
                  {t("title")}
                </h2>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                  {t("description")}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => openModal("partnership")}
                    className="btn-tactile cursor-pointer inline-flex items-center justify-center gap-2 rounded-full bg-[#065bf8] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(6,91,248,0.55)] hover:bg-[#0047d4] sm:text-base"
                  >
                    <span>{t("cta")}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <a
                    href={COMPANY.socials.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-tactile inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-7 py-3.5 text-sm font-semibold text-[var(--text)] hover:border-[#065bf8]/40 hover:text-[#065bf8] dark:hover:text-[#60a5fa] sm:text-base"
                  >
                    <Send className="h-4 w-4" />
                    <span>{t("telegramCta")}</span>
                  </a>
                </div>
              </div>

              {/* Quick Topic Selector Chips */}
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-subtle)]">
                  {tModal("topicLabel")}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {SERVICE_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => openModal(topic)}
                      className="cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text)] transition-all hover:border-[#065bf8] hover:bg-[#065bf8] hover:text-white"
                    >
                      {tModal(`topics.${topic}`)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
