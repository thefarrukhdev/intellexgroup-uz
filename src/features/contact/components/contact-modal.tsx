"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { ContactForm } from "@/features/contact/components/contact-form";
import { ContactSuccess } from "@/features/contact/components/contact-success";
import { useContactModal } from "@/features/contact/components/contact-modal-provider";
import { useDialog } from "@/hooks/use-dialog";

const TITLE_ID = "contact-modal-title";
const DESCRIPTION_ID = "contact-modal-description";

/**
 * The contact dialog shell. It stays mounted while closed (just hidden) so a
 * half-written message survives an accidental close.
 */
export function ContactModal() {
  const t = useTranslations("ContactModal");
  const { isOpen, initialTopic, closeModal } = useContactModal();
  const [submitted, setSubmitted] = useState(false);

  const { panelRef, onKeyDown } = useDialog({
    open: isOpen,
    onClose: closeModal,
    initialFocusId: "contact-name",
  });

  const handleClose = () => {
    closeModal();
    // Return to the form only after the dialog has gone.
    window.setTimeout(() => setSubmitted(false), 200);
  };

  return (
    <div
      hidden={!isOpen}
      role="dialog"
      aria-modal="true"
      aria-labelledby={TITLE_ID}
      aria-describedby={submitted ? undefined : DESCRIPTION_ID}
      data-lenis-prevent=""
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4"
    >
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="modal-backdrop fixed inset-0 bg-ink/75 backdrop-blur-sm"
      />

      <div
        ref={panelRef}
        className="modal-panel relative z-10 my-auto w-full max-w-lg rounded-md border border-[var(--line-dark)] bg-ink p-6 text-paper sm:p-8"
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label={t("close")}
          className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-paper/60 transition-colors hover:bg-paper/10 hover:text-paper"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {submitted ? <ContactSuccess titleId={TITLE_ID} onClose={handleClose} /> : null}

        <div hidden={submitted}>
          <header className="pr-10">
            <p className="flex items-center gap-3 label text-paper/60">
              <span aria-hidden="true" className="h-px w-8 bg-lapis-bright" />
              INTELLEX GROUP
            </p>
            <h2 id={submitted ? undefined : TITLE_ID} className="mt-4 text-3xl display">
              {t("title")}
            </h2>
            <p id={DESCRIPTION_ID} className="mt-2 text-paper/70">
              {t("description")}
            </p>
          </header>
          <ContactForm
            open={isOpen}
            initialTopic={initialTopic}
            onSuccess={() => setSubmitted(true)}
          />
        </div>
      </div>
    </div>
  );
}
