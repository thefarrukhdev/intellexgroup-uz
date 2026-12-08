"use client";

import { useTranslations } from "next-intl";
import {
  ArrowRight,
  Bot,
  Briefcase,
  Globe,
  Smartphone,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { SERVICES, type ServiceItem } from "@/config/company";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<ServiceItem["iconName"], LucideIcon> = {
  Globe,
  Smartphone,
  Bot,
  Users,
  Briefcase,
  Workflow,
};

export function ServicesSection() {
  const t = useTranslations("Services");
  const { openModal } = useContactModal();

  const webService = SERVICES[0]!;
  const autoService = SERVICES[5]!;
  const coreServices = SERVICES.slice(1, 5);

  const renderCard = (
    service: ServiceItem,
    indexLabel: string,
    variant: "featured-light" | "featured-dark" | "standard",
    spanClass: string,
    delayMs: number
  ) => {
    const Icon = ICON_MAP[service.iconName];
    const isDark = variant === "featured-dark";

    return (
      <Reveal key={service.id} delayMs={delayMs} className={spanClass}>
        <article
          className={cn(
            "bento-card group flex h-full flex-col justify-between rounded-[2rem] border p-7",
            isDark
              ? "border-slate-800 bg-[#0b1020] text-white"
              : "border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[#065bf8]/40"
          )}
        >
          <div>
            <div className="flex items-center justify-between">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-105",
                  isDark
                    ? "bg-[#065bf8] text-white"
                    : "bg-[var(--brand-soft)] text-[#065bf8] group-hover:bg-[#065bf8] group-hover:text-white dark:text-[#60a5fa]"
                )}
              >
                <Icon className="h-6 w-6" />
              </div>

              <span
                className={cn(
                  "font-mono text-xs font-bold tracking-widest",
                  isDark ? "text-slate-500" : "text-[var(--text-subtle)]"
                )}
              >
                {indexLabel}
              </span>
            </div>

            <h3
              className={cn(
                "mt-6 font-extrabold tracking-tight",
                variant === "standard" ? "text-xl" : "text-2xl sm:text-3xl",
                isDark ? "text-white" : "text-[var(--text)]"
              )}
            >
              {t(`items.${service.id}.title`)}
            </h3>

            <p
              className={cn(
                "mt-2.5 text-sm leading-relaxed sm:text-[0.95rem]",
                isDark ? "text-slate-300" : "text-[var(--text-muted)]"
              )}
            >
              {t(`items.${service.id}.desc`)}
            </p>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap gap-1.5">
              {service.tags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-[11px] font-semibold",
                    isDark
                      ? "bg-white/10 text-slate-200"
                      : "bg-[var(--surface)] text-[var(--text-subtle)]"
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>

            <div
              className={cn(
                "mt-5 border-t pt-4",
                isDark ? "border-white/10" : "border-[var(--border)]"
              )}
            >
              <button
                type="button"
                onClick={() => openModal(service.id)}
                className={cn(
                  "cursor-pointer inline-flex items-center gap-1.5 text-sm font-bold transition-colors",
                  isDark
                    ? "text-blue-400 hover:text-blue-300"
                    : "text-[#065bf8] hover:text-[#0047d4] dark:text-[#60a5fa]"
                )}
              >
                <span>{t("cta")}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </article>
      </Reveal>
    );
  };

  return (
    <section id="services" className="scroll-mt-24 py-20 sm:py-24">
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

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* Row 1: 7 + 5 Asymmetric Featured Services */}
          {renderCard(webService, "01", "featured-light", "lg:col-span-7", 0)}
          {renderCard(autoService, "02", "featured-dark", "lg:col-span-5", 70)}

          {/* Row 2: 4x3-col Core Capabilities */}
          {coreServices.map((srv, idx) =>
            renderCard(
              srv,
              `0${idx + 3}`,
              "standard",
              "sm:col-span-6 lg:col-span-3",
              (idx + 2) * 55
            )
          )}
        </div>
      </div>
    </section>
  );
}
