"use client";

import { useContactModal } from "@/features/contact/components/contact-modal-provider";
import { PillButton } from "@/components/ui/pill";

interface TeamContactProps {
  title: string;
  cta: string;
}

export function TeamContact({ title, cta }: TeamContactProps) {
  const { openModal } = useContactModal();

  return (
    <div>
      <p className="text-3xl display sm:text-4xl">{title}</p>
      <PillButton surface="light" size="sm" arrow className="mt-6" onClick={() => openModal("web")}>
        {cta}
      </PillButton>
    </div>
  );
}
