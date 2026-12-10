"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { sectionNumber } from "@/config/navigation";
import { SERVICES, type ServiceId } from "@/content/services";
import { useContactModal } from "@/features/contact/components/contact-modal-provider";
import { DashList } from "@/components/ui/dash-list";
import { Section } from "@/components/ui/section";
import { SectionHeader } from "@/components/ui/section-header";
import { cn } from "@/lib/cn";
import { formatIndex } from "@/lib/format";

/** Accordion index of services: one row open at a time. */
export function ServicesSection() {
  const t = useTranslations("Services");
  const { openModal } = useContactModal();
  const [openId, setOpenId] = useState<ServiceId | null>(SERVICES[0]?.id ?? null);
  const baseId = useId();

  return (
    <Section id="services" tone="dark" className="py-28 sm:py-40">
      <div className="shell">
        <SectionHeader
          surface="dark"
          number={sectionNumber("services")}
          kicker={t("kicker")}
          title={t("title")}
          subtitle={t("subtitle")}
        />

        <ul className="mt-16 border-t border-[var(--line-dark)] sm:mt-24">
          {SERVICES.map((service, index) => {
            const open = openId === service.id;
            const panelId = `${baseId}-${service.id}`;
            const buttonId = `${panelId}-button`;

            return (
              <li key={service.id} className="border-b border-[var(--line-dark)]">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenId(open ? null : service.id)}
                    className="group grid w-full cursor-pointer grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-7 text-left md:grid-cols-12 md:gap-6"
                  >
                    <span className="font-mono text-xs text-stone md:col-span-3">
                      {formatIndex(index + 1)}
                    </span>
                    <span
                      className={cn(
                        "text-[clamp(1.5rem,3vw,2.5rem)] display transition-colors duration-300 md:col-span-5",
                        open ? "text-paper" : "text-paper/55 group-hover:text-paper",
                      )}
                    >
                      {t(`items.${service.id}.title`)}
                    </span>
                    <span className="hidden font-mono text-xs text-paper/50 md:col-span-3 md:block">
                      {service.stack}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative h-4 w-4 justify-self-end md:col-span-1",
                        "before:absolute before:top-1/2 before:left-0 before:h-px before:w-4 before:bg-current",
                        "after:absolute after:top-0 after:left-1/2 after:h-4 after:w-px after:bg-current after:transition-transform after:duration-500 after:ease-out-quint",
                        open && "after:scale-y-0",
                      )}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  inert={!open}
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-700 ease-out-quint",
                    open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="grid gap-8 pb-10 md:grid-cols-12 md:gap-6">
                      <div className="md:col-span-4 md:col-start-4">
                        <p className="text-base leading-relaxed text-paper/75">
                          {t(`items.${service.id}.desc`)}
                        </p>
                        <p className="mt-6 font-mono text-[0.6875rem] text-paper/60">
                          {service.endpoint}
                        </p>
                      </div>
                      <div className="md:col-span-5">
                        <p className="label text-stone">{t("deliverablesLabel")}</p>
                        <DashList
                          items={t.raw(`items.${service.id}.deliverables`) as string[]}
                          className="mt-3 text-sm text-paper/80"
                          markerClassName="bg-lapis-bright"
                        />
                        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                          <p className="text-sm text-paper/55">
                            {t("timelineLabel")}:{" "}
                            <span className="text-paper">{t(`items.${service.id}.timeline`)}</span>
                          </p>
                          <button
                            type="button"
                            onClick={() => openModal(service.id)}
                            className="cursor-pointer link-draw text-sm font-medium text-lapis-bright"
                          >
                            {t("cta")} →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
