"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { COMPANY } from "@/config/site";
import {
  contactPayloadSchema,
  isValidationCode,
  SERVICE_TOPICS,
  type ContactPayload,
  type ServiceTopic,
} from "@/features/contact/schema";
import {
  CONTACT_CONTROL_CLASS,
  ContactField,
  controlA11y,
} from "@/features/contact/components/contact-field";
import { PhoneInput } from "@/features/contact/components/phone-field";
import { MessageInput } from "@/features/contact/components/message-field";
import { GlideSelect, type GlideSelectOption } from "@/components/ui/glide-select";
import { PillButton } from "@/components/ui/pill";
import { cn } from "@/lib/cn";

const emptyValues = (topic: ServiceTopic): ContactPayload => ({
  name: "",
  phone: "",
  email: "",
  topic,
  message: "",
  website: "",
});

interface ContactFormProps {
  /** True while the dialog is visible; opening re-applies `initialTopic`. */
  open: boolean;
  initialTopic: ServiceTopic;
  onSuccess: () => void;
}

export function ContactForm({ open, initialTopic, onSuccess }: ContactFormProps) {
  const t = useTranslations("ContactModal");
  const [serverError, setServerError] = useState<"generic" | "rateLimited" | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactPayload>({
    resolver: zodResolver(contactPayloadSchema),
    defaultValues: emptyValues(initialTopic),
    // Validate a field once the visitor leaves it, then keep it live.
    mode: "onTouched",
  });

  const topic = useWatch({ control, name: "topic" });
  const message = useWatch({ control, name: "message" }) ?? "";

  useEffect(() => {
    if (open) setValue("topic", initialTopic);
  }, [open, initialTopic, setValue]);

  const topicOptions = useMemo<readonly GlideSelectOption<ServiceTopic>[]>(
    () => SERVICE_TOPICS.map((value) => ({ value, label: t(`topics.${value}`) })),
    [t],
  );

  const text = (code?: string): string | undefined =>
    isValidationCode(code) ? t(`validation.${code}`) : undefined;

  const submit = handleSubmit(async (data) => {
    setServerError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        setServerError(response.status === 429 ? "rateLimited" : "generic");
        return;
      }
      // Not cleared here: the form is still fading out and a blur would validate it as empty.
      // The dialog remounts it (new key) once it has closed.
      onSuccess();
    } catch {
      setServerError("generic");
    }
  });

  /** Ctrl/⌘ + Enter sends from anywhere in the form. */
  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <form
      onSubmit={submit}
      onKeyDown={onKeyDown}
      noValidate
      className="modal-stagger mt-7 space-y-5 [--base:2]"
    >
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <ContactField id="contact-name" label={t("nameLabel")} error={text(errors.name?.message)}>
          <input
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            maxLength={80}
            placeholder={t("namePlaceholder")}
            className={cn(CONTACT_CONTROL_CLASS, "h-11")}
            {...controlA11y("contact-name", Boolean(errors.name))}
            {...register("name")}
          />
        </ContactField>

        <ContactField
          id="contact-phone"
          label={t("phoneLabel")}
          error={text(errors.phone?.message)}
        >
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <PhoneInput
                id="contact-phone"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                placeholder={t("phonePlaceholder")}
                invalid={Boolean(errors.phone)}
              />
            )}
          />
        </ContactField>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <ContactField
          id="contact-email"
          label={t("emailLabel")}
          hint={t("optional")}
          error={text(errors.email?.message)}
        >
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={120}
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
            value={topic}
            onChange={(next) => setValue("topic", next, { shouldDirty: true })}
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
        error={text(errors.message?.message)}
      >
        <MessageInput
          id="contact-message"
          registration={register("message")}
          value={message}
          placeholder={t("messagePlaceholder")}
          invalid={Boolean(errors.message)}
        />
      </ContactField>

      {serverError ? (
        <div role="alert" className="rounded-md border border-alert/40 px-3.5 py-3 text-sm">
          <p className="text-alert">
            {serverError === "rateLimited" ? t("errorRateLimited") : t("errorGeneric")}
          </p>
          <p className="mt-2 text-paper/70">
            {t("errorContactVia")}{" "}
            <a href={COMPANY.phone.href} className="link-draw text-paper">
              {COMPANY.phone.display}
            </a>
            {" · "}
            <a
              href={COMPANY.telegram.href}
              target="_blank"
              rel="noopener noreferrer"
              className="link-draw text-paper"
            >
              {COMPANY.telegram.handle}
            </a>
          </p>
        </div>
      ) : null}

      <PillButton
        type="submit"
        surface="dark"
        arrow={!isSubmitting}
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="w-full disabled:cursor-progress disabled:opacity-60"
      >
        {isSubmitting ? t("submitting") : t("submit")}
      </PillButton>
    </form>
  );
}
