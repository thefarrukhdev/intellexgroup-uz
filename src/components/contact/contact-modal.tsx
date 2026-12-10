"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, X } from "lucide-react";
import {
  contactPayloadSchema,
  SERVICE_TOPICS,
  type ContactPayload,
} from "@/lib/contact-schema";
import { useContactModal } from "@/components/providers/contact-modal-provider";
import { GlideSelect, type GlideSelectOption } from "@/components/ui/glide-select";
import { cn } from "@/lib/utils";

const fieldControlClass = (hasError: boolean) =>
  cn(
    "w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#065bf8]",
    hasError ? "border-red-500" : "border-[#eaeaea]",
  );

export function ContactModal() {
  const t = useTranslations("ContactModal");
  const { isOpen, initialTopic, closeModal } = useContactModal();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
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

  const selectedTopic = useWatch({ control, name: "topic" }) ?? initialTopic;

  const topicOptions = useMemo<readonly GlideSelectOption<ContactPayload["topic"]>[]>(
    () =>
      SERVICE_TOPICS.map((topic) => ({
        value: topic,
        label: t(`topics.${topic}`),
      })),
    [t],
  );

  useEffect(() => {
    setValue("topic", initialTopic);
  }, [initialTopic, setValue]);

  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      document.getElementById("contact-name")?.focus();
    }, 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus();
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

      <div className="relative z-10 w-full max-w-md rounded-xl border border-[#eaeaea] bg-white p-6 text-[#111111] shadow-xl sm:p-7">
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
                    autoComplete="name"
                    placeholder={t("namePlaceholder")}
                    className={fieldControlClass(Boolean(errors.name))}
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
                    autoComplete="tel"
                    placeholder={t("phonePlaceholder")}
                    className={fieldControlClass(Boolean(errors.phone))}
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
                    autoComplete="email"
                    placeholder={t("emailPlaceholder")}
                    className={fieldControlClass(Boolean(errors.email))}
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
                  <GlideSelect
                    id="contact-topic"
                    ariaLabel={t("topicLabel")}
                    options={topicOptions}
                    value={selectedTopic}
                    onChange={(nextTopic) => setValue("topic", nextTopic, { shouldDirty: true })}
                    fullWidth
                    align="left"
                    menuWidth="trigger"
                    itemHeight={34}
                    triggerClassName="!h-[38px] !rounded-lg !px-3 !text-sm !font-normal"
                  />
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
                  className={cn(fieldControlClass(Boolean(errors.message)), "resize-none")}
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
