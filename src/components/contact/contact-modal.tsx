"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send, X } from "lucide-react";
import {
  contactPayloadSchema,
  SERVICE_TOPICS,
  type ContactPayload,
} from "@/lib/contact-schema";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { cn } from "@/lib/utils";

export function ContactModal() {
  const t = useTranslations("ContactModal");
  const { isOpen, initialTopic, closeModal } = useContactModal();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactPayload>({
    resolver: zodResolver(contactPayloadSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      topic: initialTopic,
      message: "",
      website: "",
    },
  });

  useEffect(() => {
    setValue("topic", initialTopic);
  }, [initialTopic, setValue]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeModal]);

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
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        setServerError(t("errorGeneric"));
        return;
      }

      setSubmitted(true);
      reset({
        name: "",
        phone: "",
        email: "",
        topic: initialTopic,
        message: "",
        website: "",
      });
    } catch {
      setServerError(t("errorGeneric"));
    }
  };

  if (!isOpen) return null;

  const translateValidation = (code?: string): string | undefined => {
    if (!code) return undefined;
    const key = code.replace(/^validation\./, "");
    return t(`validation.${key}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={handleClose}
          aria-label={t("close")}
          className="cursor-pointer absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3
              id="contact-modal-title"
              className="mt-5 text-2xl font-extrabold text-[var(--text)]"
            >
              {t("successTitle")}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              {t("successDesc")}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="btn-tactile cursor-pointer mt-7 inline-flex items-center justify-center rounded-full bg-[#065bf8] px-7 py-3 text-sm font-semibold text-white hover:bg-[#0047d4]"
            >
              {t("close")}
            </button>
          </div>
        ) : (
          <>
            <div className="pr-10">
              <h3
                id="contact-modal-title"
                className="text-2xl font-extrabold tracking-tight text-[var(--text)]"
              >
                {t("title")}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                {t("description")}
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-6 space-y-4"
            >
              {/* Honeypot anti-spam field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                {...register("website")}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-semibold text-[var(--text)]"
                  >
                    {t("nameLabel")}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder={t("namePlaceholder")}
                    className={cn(
                      "w-full rounded-xl border bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition-colors focus:border-[#065bf8]",
                      errors.name ? "border-red-500" : "border-[var(--border)]"
                    )}
                    {...register("name")}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-500">
                      {translateValidation(errors.name.message)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-1.5 block text-xs font-semibold text-[var(--text)]"
                  >
                    {t("phoneLabel")}
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    placeholder={t("phonePlaceholder")}
                    className={cn(
                      "w-full rounded-xl border bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition-colors focus:border-[#065bf8]",
                      errors.phone ? "border-red-500" : "border-[var(--border)]"
                    )}
                    {...register("phone")}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-500">
                      {translateValidation(errors.phone.message)}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-semibold text-[var(--text)]"
                  >
                    {t("emailLabel")}{" "}
                    <span className="font-normal text-[var(--text-subtle)]">
                      {t("optional")}
                    </span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder={t("emailPlaceholder")}
                    className={cn(
                      "w-full rounded-xl border bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition-colors focus:border-[#065bf8]",
                      errors.email ? "border-red-500" : "border-[var(--border)]"
                    )}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-500">
                      {translateValidation(errors.email.message)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="mb-1.5 block text-xs font-semibold text-[var(--text)]"
                  >
                    {t("topicLabel")}
                  </label>
                  <select
                    id="contact-topic"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition-colors focus:border-[#065bf8]"
                    {...register("topic")}
                  >
                    {SERVICE_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {t(`topics.${topic}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-semibold text-[var(--text)]"
                >
                  {t("messageLabel")}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  placeholder={t("messagePlaceholder")}
                  className={cn(
                    "w-full resize-none rounded-xl border bg-[var(--surface)] px-3.5 py-2.5 text-sm text-[var(--text)] outline-none transition-colors focus:border-[#065bf8]",
                    errors.message ? "border-red-500" : "border-[var(--border)]"
                  )}
                  {...register("message")}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-500">
                    {translateValidation(errors.message.message)}
                  </p>
                )}
              </div>

              {serverError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-400">
                  {serverError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-tactile cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#065bf8] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_24px_-8px_rgba(6,91,248,0.5)] hover:bg-[#0047d4] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t("submitting")}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>{t("submit")}</span>
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
