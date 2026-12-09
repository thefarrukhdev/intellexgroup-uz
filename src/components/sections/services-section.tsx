"use client";

import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { SERVICES } from "@/config/company";
import { Reveal } from "@/components/ui/reveal";
import { useContactModal } from "@/components/providers/contact-modal-provider";

export function ServicesSection() {
  const t = useTranslations("Services");
  const { openModal } = useContactModal();

  return (
    <section
      id="services"
      className="scroll-mt-20 border-t border-[#eaeaea] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#111111] sm:text-3xl">
              {t("title")}
            </h2>
            <p className="mt-2 text-base text-[#555555]">{t("subtitle")}</p>
          </Reveal>

          <div className="divide-y divide-[#eaeaea] border-t border-[#eaeaea] lg:col-span-8 lg:border-t-0">
            {SERVICES.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => openModal(service.id)}
                className="group flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left transition-opacity hover:opacity-75"
              >
                <div>
                  <h3 className="text-base font-semibold text-[#111111] sm:text-lg">
                    {t(`items.${service.id}.title`)}
                  </h3>
                  <p className="mt-1 text-sm text-[#555555]">
                    {t(`items.${service.id}.desc`)}
                  </p>
                </div>

                <ArrowRight className="h-4 w-4 shrink-0 text-[#999999] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#111111]" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
