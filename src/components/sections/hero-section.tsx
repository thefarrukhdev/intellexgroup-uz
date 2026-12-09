"use client";

import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useContactModal } from "@/components/providers/contact-modal-provider";

export function HeroSection() {
  const t = useTranslations("Hero");
  const { openModal } = useContactModal();

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-5xl px-4 pb-24 pt-20 sm:px-6 sm:pb-32 sm:pt-28">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-[-0.035em] text-[#111111] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
            {t("title")}
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#555555] sm:text-xl">
            {t("description")}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => openModal("web")}
              className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-[#065bf8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0047d4] sm:text-base"
            >
              <span>{t("ctaPrimary")}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              href="/#products"
              className="inline-flex items-center rounded-lg border border-[#eaeaea] bg-white px-6 py-3 text-sm font-semibold text-[#111111] transition-colors hover:border-[#cccccc] sm:text-base"
            >
              {t("ctaSecondary")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
