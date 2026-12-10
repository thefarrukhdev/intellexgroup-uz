"use client";

import { useTranslations } from "next-intl";
import { COMPANY } from "@/config/company";
import { GirihPattern } from "@/components/girih/girih-pattern";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { SplitLines } from "@/components/ui/reveal";

export function ClosingSection() {
  const t = useTranslations("Closing");
  const { openModal } = useContactModal();
  const lines = t.raw("lines") as string[];

  return (
    <section
      data-tone="dark"
      className="relative isolate overflow-hidden bg-ink py-28 text-paper sm:py-40"
    >
      <GirihPattern
        cell={120}
        className="-z-10 text-paper [mask-image:radial-gradient(ellipse_70%_80%_at_80%_40%,black,transparent)]"
        strokeOpacity={0.12}
        interlaceOpacity={0.05}
      />

      <div className="shell">
        <p className="label text-stone">05 — {t("kicker")}</p>
        <SplitLines
          as="h2"
          lines={lines}
          accentLine={1}
          className="display mt-8 text-[clamp(2.75rem,8vw,7.5rem)]"
        />

        <div className="mt-14 grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <p className="max-w-md text-base leading-relaxed text-paper/70 md:text-lg">
              {t("description")}
            </p>
            <button
              type="button"
              onClick={() => openModal("partnership")}
              className="group mt-8 inline-flex h-14 cursor-pointer items-center gap-4 rounded-full bg-paper pl-7 pr-2 text-base font-medium text-ink transition-colors hover:bg-lapis-bright hover:text-paper"
            >
              {t("cta")}
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper transition-colors group-hover:bg-paper group-hover:text-ink"
              >
                →
              </span>
            </button>
          </div>

          <dl className="grid gap-6 text-sm sm:grid-cols-3 md:col-span-7">
            <div className="border-t border-[var(--line-dark)] pt-4">
              <dt className="label text-stone">{t("phoneLabel")}</dt>
              <dd className="mt-2 text-lg">
                <a href={COMPANY.phoneHref} className="link-draw">
                  {COMPANY.phoneDisplay}
                </a>
              </dd>
            </div>
            <div className="border-t border-[var(--line-dark)] pt-4">
              <dt className="label text-stone">{t("emailLabel")}</dt>
              <dd className="mt-2 text-lg">
                <a href={COMPANY.emailHref} className="link-draw">
                  {COMPANY.email}
                </a>
              </dd>
            </div>
            <div className="border-t border-[var(--line-dark)] pt-4">
              <dt className="label text-stone">{t("telegram")}</dt>
              <dd className="mt-2 text-lg">
                <a
                  href={COMPANY.socials.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-draw"
                >
                  @intellex_group ↗
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
