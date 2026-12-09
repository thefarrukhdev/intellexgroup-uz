"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, X } from "lucide-react";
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
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-xl border border-[#eaeaea] bg-white p-6 text-[#111111] shadow-xl sm:p-7">
        <button
          type="button"
          onClick={handleClose}
          aria-label={t("close")}
          className="cursor-pointer absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-md text-[#888888] transition-colors hover:bg-[#fafafa] hover:text-[#111111]"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check className="h-6 w-6" />
            </div>
            <h3
              id="contact-modal-title"
              className="mt-4 text-xl font-bold text-[#111111]"
            >
              {t("successTitle")}
            </h3>
            <p className="mt-2 text-sm text-[#555555]">{t("successDesc")}</p>
            <button
              type="button"
              onClick={handleClose}
              className="cursor-pointer mt-6 inline-flex rounded-lg bg-[#111111] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#065bf8]"
            >
              {t("close")}
            </button>
          </div>
        ) : (
          <>
            <div className="pr-8">
              <h3
                id="contact-modal-title"
                className="text-xl font-bold tracking-tight text-[#111111]"
              >
                {t("title")}
              </h3>
              <p className="mt-1 text-sm text-[#555555]">{t("description")}</p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="mt-5 space-y-3.5"
            >
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                {...register("website")}
              />

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1 block text-xs font-medium text-[#111111]"
                  >
                    {t("nameLabel")}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder={t("namePlaceholder")}
                    className={cn(
                      "w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#065bf8]",
                      errors.name ? "border-red-500" : "border-[#eaeaea]"
                    )}
                    {...register("name")}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-600">
                      {translateValidation(errors.name.message)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-1 block text-xs font-medium text-[#111111]"
                  >
                    {t("phoneLabel")}
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    placeholder={t("phonePlaceholder")}
                    className={cn(
                      "w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#065bf8]",
                      errors.phone ? "border-red-500" : "border-[#eaeaea]"
                    )}
                    {...register("phone")}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">
                      {translateValidation(errors.phone.message)}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1 block text-xs font-medium text-[#111111]"
                  >
                    {t("emailLabel")}{" "}
                    <span className="font-normal text-[#888888]">
                      {t("optional")}
                    </span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder={t("emailPlaceholder")}
                    className={cn(
                      "w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#065bf8]",
                      errors.email ? "border-red-500" : "border-[#eaeaea]"
                    )}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">
                      {translateValidation(errors.email.message)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="mb-1 block text-xs font-medium text-[#111111]"
                  >
                    {t("topicLabel")}
                  </label>
                  <select
                    id="contact-topic"
                    className="w-full rounded-lg border border-[#eaeaea] bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#065bf8]"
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
                  className="mb-1 block text-xs font-medium text-[#111111]"
                >
                  {t("messageLabel")}
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  placeholder={t("messagePlaceholder")}
                  className={cn(
                    "w-full resize-none rounded-lg border bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#065bf8]",
                    errors.message ? "border-red-500" : "border-[#eaeaea]"
                  )}
                  {...register("message")}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-600">
                    {translateValidation(errors.message.message)}
                  </p>
                )}
              </div>

              {serverError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {serverError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#065bf8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0047d4] disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t("submitting")}</span>
                  </>
                ) : (
                  <span>{t("submit")}</span>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
