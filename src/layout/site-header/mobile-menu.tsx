"use client";

import { useTranslations } from "next-intl";
import { COMPANY } from "@/config/site";
import { HOME_SECTIONS, type HomeSectionId } from "@/config/navigation";
import { LocaleSwitcher } from "@/layout/locale-switcher";
import { MetaList, type MetaItem } from "@/components/ui/meta-list";
import { PillButton } from "@/components/ui/pill";
import { SectionLink } from "@/layout/section-link";
import { cn } from "@/lib/cn";

interface MobileMenuProps {
  id: string;
  open: boolean;
  currentSection: HomeSectionId | null;
  onSelect: () => void;
  onContact: () => void;
  onClose: () => void;
}

export function MobileMenu({
  id,
  open,
  currentSection,
  onSelect,
  onContact,
  onClose,
}: MobileMenuProps) {
  const t = useTranslations("Navigation");
  const closing = useTranslations("Closing");

  const channels: MetaItem[] = [
    { label: closing("phoneLabel"), value: COMPANY.phone.display, href: COMPANY.phone.href },
    { label: closing("emailLabel"), value: COMPANY.email.display, href: COMPANY.email.href },
    {
      label: closing("telegram"),
      value: COMPANY.telegram.handle,
      href: COMPANY.telegram.href,
      external: true,
    },
  ];

  return (
    <div
      id={id}
      data-tone="dark"
      aria-hidden={!open}
      inert={!open}
      className={cn(
        "fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-ink px-[var(--gutter)] pt-24 pb-10 text-paper transition-[clip-path] duration-700 ease-in-out-quart lg:hidden [@media(max-height:32rem)]:pt-16 [@media(max-height:32rem)]:pb-3",
        open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)]",
      )}
    >
      <nav aria-label={t("primary")} className="flex flex-1 flex-col justify-center gap-1">
        {HOME_SECTIONS.map((section) => {
          const current = currentSection === section;
          return (
            <SectionLink
              key={section}
              section={section}
              onSelect={onSelect}
              aria-current={current ? "true" : undefined}
              className={cn(
                "flex items-center justify-between gap-4 border-b py-4 [@media(max-height:32rem)]:py-2",
                current ? "border-lapis-bright" : "border-[var(--line-dark)]",
              )}
            >
              <span className="text-4xl display [@media(max-height:32rem)]:text-2xl">
                {t(section)}
              </span>
              {current && <span aria-hidden="true" className="h-px w-8 bg-lapis-bright" />}
            </SectionLink>
          );
        })}
      </nav>

      {/* Dropped on short screens, where the list plus this block would no longer fit. */}
      <MetaList
        surface="dark"
        items={channels}
        className="mt-8 grid gap-4 border-t border-[var(--line-dark)] pt-6 text-sm [@media(max-height:46rem)]:hidden"
        valueClassName="mt-1 text-base"
      />

      {/* Wraps on the narrowest foldables, where both do not fit on one row. */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 [@media(max-height:32rem)]:mt-4">
        <LocaleSwitcher display="touch" onSelect={onClose} />
        <PillButton surface="dark" onClick={onContact}>
          {t("contact")}
        </PillButton>
      </div>
    </div>
  );
}
