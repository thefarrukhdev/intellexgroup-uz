"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { CONTACT_CONTROL_CLASS, controlA11y } from "@/features/contact/components/contact-field";
import { MESSAGE_MAX_LENGTH } from "@/features/contact/schema";
import { cn } from "@/lib/cn";

interface MessageInputProps {
  id: string;
  registration: UseFormRegisterReturn;
  /** Current text, for the counter and for resizing. */
  value: string;
  placeholder: string;
  invalid: boolean;
}

/** Textarea that grows with its content (up to a cap) and shows a length counter. */
export function MessageInput({ id, registration, value, placeholder, invalid }: MessageInputProps) {
  const areaRef = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight + 2}px`;
  }, [value]);

  const { ref: registerRef, ...rest } = registration;
  const setRef = useCallback(
    (node: HTMLTextAreaElement | null) => {
      areaRef.current = node;
      registerRef(node);
    },
    [registerRef],
  );

  return (
    <div className="relative">
      <textarea
        ref={setRef}
        rows={4}
        maxLength={MESSAGE_MAX_LENGTH}
        placeholder={placeholder}
        className={cn(CONTACT_CONTROL_CLASS, "max-h-64 min-h-28 resize-none py-3 pb-7")}
        {...controlA11y(id, invalid)}
        {...rest}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 bottom-2 font-mono text-[0.6875rem] text-paper/40 tabular-nums"
      >
        {value.length} / {MESSAGE_MAX_LENGTH}
      </span>
    </div>
  );
}
