"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { SERVICES } from "@/config/company";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { SplitLines } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

export function ServicesSection() {
  const t = useTranslations("Services");
  const { openModal } = useContactModal();
  const [openId, setOpenId] = useState<string | null>(SERVICES[0].id);
  const baseId = useId();

  return (
    <section id="services" data-tone="dark" className="bg-ink py-28 text-paper sm:py-40">
      <div className="shell">
        <header className="grid gap-6 md:grid-cols-12">
          <p className="label text-stone md:col-span-3">02 — {t("kicker")}</p>
          <div className="md:col-span-9">
            <SplitLines
              lines={[t("title")]}
              className="display max-w-[16ch] text-[clamp(2.25rem,5vw,4.5rem)]"
            />
            <p className="mt-5 max-w-xl text-base text-paper/60">{t("subtitle")}</p>
          </div>
        </header>

        <ul className="mt-16 border-t border-[var(--line-dark)] sm:mt-24">
          {SERVICES.map((service) => {
            const open = openId === service.id;
            const panelId = `${baseId}-${service.id}`;
            const deliverables = t.raw(`items.${service.id}.deliverables`) as string[];

            return (
              <li key={service.id} className="border-b border-[var(--line-dark)]">
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenId(open ? null : service.id)}
                    className="group grid w-full cursor-pointer grid-cols-[3rem_1fr_auto] items-baseline gap-4 py-7 text-left md:grid-cols-12 md:gap-6"
                  >
                    <span className="font-mono text-xs text-stone md:col-span-3">{service.code}</span>
                    <span
                      className={cn(
                        "display text-[clamp(1.5rem,3vw,2.5rem)] transition-colors duration-300 md:col-span-5",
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
                        "before:absolute before:left-0 before:top-1/2 before:h-px before:w-4 before:bg-current",
                        "after:absolute after:left-1/2 after:top-0 after:h-4 after:w-px after:bg-current after:transition-transform after:duration-500 after:ease-out-quint",
                        open && "after:scale-y-0",
                      )}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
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
                        <p className="mt-6 font-mono text-[0.6875rem] text-paper/40">{service.endpoint}</p>
                      </div>
                      <div className="md:col-span-5">
                        <p className="label text-stone">{t("deliverablesLabel")}</p>
                        <ul className="mt-3 space-y-2 text-sm text-paper/80">
                          {deliverables.map((item) => (
                            <li key={item} className="flex gap-3">
                              <span aria-hidden="true" className="mt-2 h-px w-3 shrink-0 bg-lapis-bright" />
                              {item}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                          <p className="text-sm text-paper/55">
                            {t("timelineLabel")}:{" "}
                            <span className="text-paper">{t(`items.${service.id}.timeline`)}</span>
                          </p>
                          <button
                            type="button"
                            onClick={() => openModal(service.id)}
                            className="link-draw cursor-pointer text-sm font-medium text-lapis-bright"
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
    </section>
  );
}
