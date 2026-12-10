"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, X } from "lucide-react";
import {
  contactPayloadSchema,
  isValidationCode,
  SERVICE_TOPICS,
  type ContactPayload,
} from "@/features/contact/schema";
import { useContactModal } from "@/features/contact/components/contact-modal-provider";
import {
  CONTACT_CONTROL_CLASS,
  ContactField,
  controlA11y,
} from "@/features/contact/components/contact-field";
import { GlideSelect, type GlideSelectOption } from "@/components/ui/glide-select";
import { PillButton } from "@/components/ui/pill";
import { cn } from "@/lib/cn";

const TITLE_ID = "contact-modal-title";
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const emptyValues = (topic: ContactPayload["topic"]): ContactPayload => ({
  name: "",
  phone: "",
  email: "",
  topic,
  message: "",
  website: "",
});

export function ContactModal() {
  const t = useTranslations("ContactModal");
  const { isOpen, initialTopic, closeModal } = useContactModal();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactPayload>({
    resolver: zodResolver(contactPayloadSchema),
    defaultValues: emptyValues(initialTopic),
  });

  const selectedTopic = useWatch({ control, name: "topic" }) ?? initialTopic;

  const topicOptions = useMemo<readonly GlideSelectOption<ContactPayload["topic"]>[]>(
    () => SERVICE_TOPICS.map((topic) => ({ value: topic, label: t(`topics.${topic}`) })),
    [t],
  );

  useEffect(() => {
    setValue("topic", initialTopic);
  }, [initialTopic, setValue]);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      document.getElementById("contact-name")?.focus();
    }, 10);

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [isOpen, closeModal]);

  /** Keeps Tab / Shift+Tab inside the dialog. */
  const trapFocus = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;
    const active = document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }, []);

  const handleClose = () => {
    closeModal();
    window.setTimeout(() => {
      setSubmitted(false);
      setServerError(null);
    }, 200);
  };

  const onSubmit = async (data: ContactPayload) => {
    setServerError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        setServerError(t("errorGeneric"));
        return;
      }
      setSubmitted(true);
      reset(emptyValues(initialTopic));
    } catch {
      setServerError(t("errorGeneric"));
    }
  };

  if (!isOpen) return null;

  const message = (code?: string): string | undefined =>
    isValidationCode(code) ? t(`validation.${code}`) : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={TITLE_ID}
      data-lenis-prevent=""
      onKeyDown={trapFocus}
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

        {submitted ? (
          <div className="py-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-md border border-lapis-bright text-lapis-bright">
              <Check className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 id={TITLE_ID} className="mt-6 text-3xl display">
              {t("successTitle")}
            </h2>
            <p className="mt-3 max-w-sm text-paper/70">{t("successDesc")}</p>
            <PillButton surface="dark" variant="outline" onClick={handleClose} className="mt-8">
              {t("close")}
            </PillButton>
          </div>
        ) : (
          <>
            <header className="pr-10">
              <p className="flex items-center gap-3 label text-paper/60">
                <span aria-hidden="true" className="h-px w-8 bg-lapis-bright" />
                INTELLEX GROUP
              </p>
              <h2 id={TITLE_ID} className="mt-4 text-3xl display">
                {t("title")}
              </h2>
              <p className="mt-2 text-paper/70">{t("description")}</p>
            </header>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-5">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                {...register("website")}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <ContactField
                  id="contact-name"
                  label={t("nameLabel")}
                  error={message(errors.name?.message)}
                >
                  <input
                    type="text"
                    autoComplete="name"
                    placeholder={t("namePlaceholder")}
                    className={cn(CONTACT_CONTROL_CLASS, "h-11")}
                    {...controlA11y("contact-name", Boolean(errors.name))}
                    {...register("name")}
                  />
                </ContactField>

                <ContactField
                  id="contact-phone"
                  label={t("phoneLabel")}
                  error={message(errors.phone?.message)}
                >
                  <input
                    type="tel"
                    autoComplete="tel"
                    placeholder={t("phonePlaceholder")}
                    className={cn(CONTACT_CONTROL_CLASS, "h-11")}
                    {...controlA11y("contact-phone", Boolean(errors.phone))}
                    {...register("phone")}
                  />
                </ContactField>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <ContactField
                  id="contact-email"
                  label={t("emailLabel")}
                  hint={t("optional")}
                  error={message(errors.email?.message)}
                >
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder={t("emailPlaceholder")}
                    className={cn(CONTACT_CONTROL_CLASS, "h-11")}
                    {...controlA11y("contact-email", Boolean(errors.email))}
                    {...register("email")}
                  />
                </ContactField>

                <ContactField id="contact-topic" label={t("topicLabel")}>
                  <GlideSelect
                    id="contact-topic"
                    ariaLabel={t("topicLabel")}
                    options={topicOptions}
                    value={selectedTopic}
                    onChange={(nextTopic) => setValue("topic", nextTopic, { shouldDirty: true })}
                    fullWidth
                    align="left"
                    menuWidth="trigger"
                    itemHeight={36}
                    className="glide-select--on-dark glide-select--field"
                  />
                </ContactField>
              </div>

              <ContactField
                id="contact-message"
                label={t("messageLabel")}
                error={message(errors.message?.message)}
              >
                <textarea
                  rows={4}
                  placeholder={t("messagePlaceholder")}
                  className={cn(CONTACT_CONTROL_CLASS, "resize-none py-3")}
                  {...controlA11y("contact-message", Boolean(errors.message))}
                  {...register("message")}
                />
              </ContactField>

              {serverError ? (
                <p
                  role="alert"
                  className="rounded-md border border-alert/40 px-3.5 py-3 text-sm text-alert"
                >
                  {serverError}
                </p>
              ) : null}

              <PillButton
                type="submit"
                surface="dark"
                arrow={!isSubmitting}
                disabled={isSubmitting}
                className="w-full disabled:cursor-progress disabled:opacity-60"
              >
                {isSubmitting ? t("submitting") : t("submit")}
              </PillButton>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
