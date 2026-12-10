"use client";

import { useContactModal } from "@/features/contact/components/contact-modal-provider";
import { ExternalLink } from "@/components/ui/external-link";
import { PillButton } from "@/components/ui/pill";

interface CaseStudyContactProps {
  title: string;
  cta: string;
  visitLabel: string;
  url: string;
}

export function CaseStudyContact({ title, cta, visitLabel, url }: CaseStudyContactProps) {
  const { openModal } = useContactModal();

  return (
    <div>
      <p className="text-3xl display sm:text-4xl">{title}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
        <PillButton surface="light" size="sm" arrow onClick={() => openModal("web")}>
          {cta}
        </PillButton>
        <ExternalLink href={url} arrow className="text-stone-dark">
          {visitLabel}
        </ExternalLink>
      </div>
    </div>
  );
}
