"use client";

import { useLayoutEffect, useRef, type ChangeEvent, type FocusEvent } from "react";
import {
  caretAfterFormat,
  formatPhoneInput,
  PHONE_PREFIX,
  phoneDigits,
} from "@/features/contact/phone";
import { CONTACT_CONTROL_CLASS, controlA11y } from "@/features/contact/components/contact-field";
import { cn } from "@/lib/cn";

interface PhoneInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  /** Callback ref, e.g. react-hook-form's `field.ref`. */
  inputRef: (node: HTMLInputElement | null) => void;
  placeholder: string;
  invalid: boolean;
}

/**
 * Telephone input with a live mask: only digits (and a leading "+") can be
 * entered, "+998" is filled in on focus, pasted numbers in any common format
 * are normalised and the caret stays put when editing in the middle.
 */
export function PhoneInput({
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  placeholder,
  invalid,
}: PhoneInputProps) {
  const localRef = useRef<HTMLInputElement | null>(null);
  const pendingCaret = useRef<number | null>(null);

  // Restore the caret after React has written the formatted value.
  useLayoutEffect(() => {
    const input = localRef.current;
    if (input && pendingCaret.current !== null && document.activeElement === input) {
      input.setSelectionRange(pendingCaret.current, pendingCaret.current);
    }
    pendingCaret.current = null;
  }, [value]);

  const setRefs = (node: HTMLInputElement | null) => {
    localRef.current = node;
    inputRef(node);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const formatted = formatPhoneInput(raw);
    pendingCaret.current = caretAfterFormat(
      raw,
      event.target.selectionStart ?? raw.length,
      formatted,
    );
    onChange(formatted);
  };

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    if (value === "") {
      onChange(PHONE_PREFIX);
      // Put the caret after the prefix once it is rendered.
      pendingCaret.current = PHONE_PREFIX.length;
      event.target.setSelectionRange(PHONE_PREFIX.length, PHONE_PREFIX.length);
    }
  };

  const handleBlur = () => {
    // A bare country code is not an answer: clear it so "required" can speak.
    if (phoneDigits(value) === "998" || value.trim() === "+") onChange("");
    onBlur();
  };

  return (
    <input
      ref={setRefs}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      spellCheck={false}
      maxLength={22}
      placeholder={placeholder}
      value={value}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={cn(CONTACT_CONTROL_CLASS, "h-11 tabular-nums")}
      {...controlA11y(id, invalid)}
    />
  );
}
