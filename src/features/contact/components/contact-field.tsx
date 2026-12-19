import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Shared look for the modal's text inputs and textarea (dark surface). */
export const CONTACT_CONTROL_CLASS = cn(
  "contact-control block w-full rounded-md border bg-ink-2 px-3.5 text-base text-paper",
  "transition-colors duration-200 outline-none placeholder:text-paper/35",
  "border-[var(--line-dark)] hover:border-paper/25 focus:border-lapis-bright",
  "aria-[invalid=true]:border-alert",
);

/** id, aria-invalid and aria-describedby for a control inside a `ContactField`. */
export function controlA11y(id: string, hasError: boolean) {
  return {
    id,
    "aria-invalid": hasError || undefined,
    "aria-describedby": hasError ? `${id}-error` : undefined,
  } as const;
}

interface ContactFieldProps {
  id: string;
  label: string;
  /** Short note after the label, e.g. "(optional)". */
  hint?: string;
  /** Already-translated validation message. */
  error?: string;
  children: ReactNode;
  className?: string;
}

export function ContactField({ id, label, hint, error, children, className }: ContactFieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-2 flex flex-wrap items-baseline gap-x-2 label text-paper/70"
      >
        {label}
        {hint ? <span className="text-paper/40 normal-case">{hint}</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
