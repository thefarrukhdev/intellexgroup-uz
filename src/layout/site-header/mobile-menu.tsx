"use client";

import { useTranslations } from "next-intl";
import { HOME_SECTIONS, type HomeSectionId } from "@/config/navigation";
import { LocaleSwitcher } from "@/layout/locale-switcher";
import { PillButton } from "@/components/ui/pill";
import { cn } from "@/lib/cn";

interface MobileMenuProps {
  id: string;
  open: boolean;
  onNavigate: (id: HomeSectionId) => void;
  onContact: () => void;
  onClose: () => void;
}

export function MobileMenu({ id, open, onNavigate, onContact, onClose }: MobileMenuProps) {
  const t = useTranslations("Navigation");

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
      <nav aria-label={t("menuOpen")} className="flex flex-1 flex-col justify-center gap-1">
        {HOME_SECTIONS.map((section) => (
          <button
            key={section}
            type="button"
            onClick={() => onNavigate(section)}
            className="flex cursor-pointer items-baseline gap-4 border-b border-[var(--line-dark)] py-4 text-left [@media(max-height:32rem)]:py-2"
          >
            <span className="text-4xl display [@media(max-height:32rem)]:text-2xl">
              {t(section)}
            </span>
          </button>
        ))}
      </nav>

      <div className="flex items-center justify-between gap-4">
        <LocaleSwitcher onSelect={onClose} />
        <PillButton surface="dark" onClick={onContact}>
          {t("contact")}
        </PillButton>
      </div>
    </div>
  );
}
