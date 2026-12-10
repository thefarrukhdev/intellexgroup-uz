"use client";

import { useContactModal } from "@/components/providers/contact-modal-provider";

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
      <p className="display text-3xl sm:text-4xl">{title}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
        <button
          type="button"
          onClick={() => openModal("web")}
          className="inline-flex h-11 cursor-pointer items-center rounded-full bg-ink px-5 text-paper transition-colors hover:bg-lapis"
        >
          {cta} →
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer" className="link-draw text-stone-dark">
          {visitLabel} ↗
        </a>
      </div>
    </div>
  );
}
