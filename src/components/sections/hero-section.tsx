"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/config/company";
import { useContactModal } from "@/components/providers/contact-modal-provider";

export function HeroSection() {
  const t = useTranslations("Hero");
  const { openModal } = useContactModal();

  const ledgerRows = [
    { label: t("ledgerEntity"), value: COMPANY.legalShort },
    { label: t("ledgerTin"), value: COMPANY.tin },
    { label: t("ledgerCity"), value: COMPANY.city },
    { label: t("ledgerRails"), value: "Uzum · Payme · Click" },
  ] as const;

  return (
    <section className="border-b border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left 8 columns: Solid, clean Swiss editorial typography */}
          <div className="lg:col-span-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-subtle)]">
              {t("eyebrow")}
            </p>

            <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.035em] text-[var(--text)] sm:text-5xl lg:text-[4rem] lg:leading-[1.03]">
              {t("title")}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-muted)] sm:text-xl">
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
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-6 py-3.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--text)]/30 sm:text-base"
              >
                <span>{t("ctaSecondary")}</span>
              </Link>
            </div>
          </div>

          {/* Right 4 columns: Grounded Company Ledger */}
          <aside className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-subtle)]">
                {t("ledgerTitle")}
              </span>
              <span className="font-mono text-xs font-semibold text-[#065bf8] dark:text-[#60a5fa]">
                UZ / RU / EN
              </span>
            </div>

            <dl className="divide-y divide-[var(--border)]">
              {ledgerRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 py-3.5 text-sm"
                >
                  <dt className="shrink-0 text-[var(--text-subtle)]">
                    {row.label}
                  </dt>
                  <dd className="text-right font-medium text-[var(--text)]">
                    {row.value}
                  </dd>
                </div>
              ))}

              <div className="pt-4">
                <dt className="text-xs text-[var(--text-subtle)]">
                  {t("ledgerProducts")}
                </dt>
                <dd className="mt-2.5 flex flex-wrap gap-2">
                  <a
                    href="https://www.safaar.uz/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:border-[#065bf8] hover:text-[#065bf8]"
                  >
                    <span>safaar.uz</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href="https://baito.uz/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] hover:border-[#065bf8] hover:text-[#065bf8]"
                  >
                    <span>baito.uz</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
