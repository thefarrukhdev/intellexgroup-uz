"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { ContactForm } from "@/features/contact/components/contact-form";
import { ContactSuccess } from "@/features/contact/components/contact-success";
import { useContactModal } from "@/features/contact/components/contact-modal-provider";
import { useDialog } from "@/hooks/use-dialog";
import { cn } from "@/lib/cn";

const TITLE_ID = "contact-modal-title";
const DESCRIPTION_ID = "contact-modal-description";
/** Slightly longer than the leave animation (`modal-out`, 220ms in globals.css). */
const LEAVE_MS = 240;
/** Panel height change from the form to the confirmation. */
const RESIZE_MS = 480;
const RESIZE_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * The contact dialog shell. It stays mounted while closed (just hidden) so a
 * half-written message survives an accidental close. Opening and leaving are CSS
 * animations keyed on `data-state`; the dialog is only hidden once the leave has played.
 */
export function ContactModal() {
  const t = useTranslations("ContactModal");
  const { isOpen, initialTopic, closeModal } = useContactModal();
  const [submitted, setSubmitted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  /** Bumped to remount the form (all of its state) after a message was sent. */
  const [formKey, setFormKey] = useState(0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  const cellRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  // Follow `isOpen` during render so the first painted frame already has the right state.
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    setLeaving(!isOpen);
    // Opening again right after a successful send starts from a fresh form.
    if (isOpen && submitted) {
      setSubmitted(false);
      setFormKey((key) => key + 1);
    }
  }

  useEffect(() => {
    if (!leaving) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => {
        setLeaving(false);
        // Back to an empty form only once the dialog is gone.
        if (submitted) {
          setSubmitted(false);
          setFormKey((key) => key + 1);
        }
      },
      reduced ? 0 : LEAVE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [leaving, submitted]);

  // The form fades out and is then removed from layout; the panel glides from the form's height
  // to the confirmation's instead of snapping.
  useEffect(() => {
    const cell = cellRef.current;
    const success = successRef.current;
    if (!submitted || !cell || !success) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const from = cell.offsetHeight;
    const to = success.offsetHeight;
    if (from === to) return undefined;

    cell.style.overflow = "clip";
    const resize = cell.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: RESIZE_MS,
      easing: RESIZE_EASING,
    });
    const settle = () => {
      cell.style.overflow = "";
    };
    resize.onfinish = settle;
    resize.oncancel = settle;
    return () => resize.cancel();
  }, [submitted]);

  const { panelRef, onKeyDown } = useDialog({
    open: isOpen,
    onClose: closeModal,
    initialFocusId: "contact-name",
  });

  return (
    <div
      hidden={!isOpen && !leaving}
      // Leaving: still visible, but nothing in it can be focused or clicked.
      inert={!isOpen}
      data-state={isOpen ? "open" : "closed"}
      role="dialog"
      aria-modal="true"
      aria-labelledby={TITLE_ID}
      aria-describedby={submitted ? undefined : DESCRIPTION_ID}
      data-lenis-prevent=""
      onKeyDown={onKeyDown}
      className="modal-root fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4"
    >
      <div
        aria-hidden="true"
        onClick={closeModal}
        className="modal-backdrop fixed inset-0 bg-ink/75 backdrop-blur-sm"
      />

      <div
        ref={panelRef}
        className="modal-panel relative z-10 my-auto w-full max-w-lg rounded-md border border-[var(--line-dark)] bg-ink p-6 text-paper sm:p-8"
      >
        <button
          type="button"
          onClick={closeModal}
          aria-label={t("close")}
          className="absolute top-4 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-paper/60 transition-colors hover:bg-paper/10 hover:text-paper"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Form and confirmation share one grid cell: the panel keeps its height and the two
          cross-fade instead of the dialog jumping to the size of the shorter one. */}
        {/* The cell is 8px wider than the content on each side so `overflow: clip` during the resize
          does not cut off focus rings. */}
        <div ref={cellRef} className="-mx-2 grid px-2">
          <div
            inert={submitted}
            aria-hidden={submitted}
            className={cn(
              "col-start-1 row-start-1 transition-[opacity,translate,display] transition-discrete duration-300 ease-out motion-reduce:transition-none",
              submitted && "pointer-events-none hidden -translate-y-2 opacity-0",
            )}
          >
            <header className="modal-stagger pr-10">
              <p className="flex items-center gap-3 label text-paper/60">
                <span aria-hidden="true" className="h-px w-8 bg-lapis-bright" />
                INTELLEX
              </p>
              <h2 id={submitted ? undefined : TITLE_ID} className="mt-4 text-3xl display">
                {t("title")}
              </h2>
              <p id={DESCRIPTION_ID} className="mt-2 text-paper/70">
                {t("description")}
              </p>
            </header>
            <ContactForm
              key={formKey}
              open={isOpen}
              initialTopic={initialTopic}
              onSuccess={() => setSubmitted(true)}
            />
          </div>

          {submitted ? (
            <div ref={successRef} className="col-start-1 row-start-1 self-start">
              <ContactSuccess titleId={TITLE_ID} onClose={closeModal} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
