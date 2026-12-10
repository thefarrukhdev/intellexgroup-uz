"use client";

import { useTranslations } from "next-intl";
import { sectionNumber } from "@/config/navigation";
import { COMPANY } from "@/config/site";
import { GirihPattern } from "@/features/girih/girih-pattern";
import { useContactModal } from "@/features/contact/components/contact-modal-provider";
import { MetaList, type MetaItem } from "@/components/ui/meta-list";
import { Magnetic } from "@/components/motion/magnetic";
import { PillButton } from "@/components/ui/pill";
import { SplitLines } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { formatIndex } from "@/lib/format";

export function ClosingSection() {
  const t = useTranslations("Closing");
  const { openModal } = useContactModal();

  const channels: MetaItem[] = [
    { label: t("phoneLabel"), value: COMPANY.phone.display, href: COMPANY.phone.href },
    { label: t("emailLabel"), value: COMPANY.email.display, href: COMPANY.email.href },
    {
      label: t("telegram"),
      value: COMPANY.telegram.handle,
      href: COMPANY.telegram.href,
      external: true,
    },
  ];

  return (
    <Section tone="dark" className="relative isolate overflow-hidden py-28 sm:py-40">
      <GirihPattern
        cell={120}
        className="-z-10 [mask-image:radial-gradient(ellipse_70%_80%_at_80%_40%,black,transparent)] text-paper"
        strokeOpacity={0.12}
        interlaceOpacity={0.05}
      />

      <div className="shell">
        <p className="label text-stone">
          {formatIndex(sectionNumber("closing"))} — {t("kicker")}
        </p>
        <SplitLines
          lines={t.raw("lines") as string[]}
          accentLine={1}
          className="mt-8 text-[clamp(2.75rem,8vw,7.5rem)] display"
        />

        <div className="mt-14 grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <p className="max-w-md text-base leading-relaxed text-paper/70 md:text-lg">
              {t("description")}
            </p>
            <Magnetic className="mt-8">
              <PillButton surface="dark" size="lg" arrow onClick={() => openModal("partnership")}>
                {t("cta")}
              </PillButton>
            </Magnetic>
          </div>

          <MetaList
            surface="dark"
            items={channels}
            className="grid gap-6 text-sm sm:grid-cols-3 md:col-span-7"
            itemClassName="border-t border-[var(--line-dark)] pt-4"
            valueClassName="mt-2 text-lg"
          />
        </div>
      </div>
    </Section>
  );
}
