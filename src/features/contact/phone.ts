/**
 * Phone input rules for the contact form. Uzbek numbers are the default and get
 * the mask "+998 90 123 45 67"; a number typed with another country code stays
 * international. Pure functions so the field, the schema and tests share them.
 */

const UZ_CODE = "998";
/** National part of an Uzbek number: operator code (2) + 7 digits. */
const UZ_NATIONAL_LENGTH = 9;
const MAX_INTERNATIONAL_DIGITS = 15;
const MIN_PHONE_DIGITS = 7;

export const PHONE_PREFIX = "+998 ";

export const phoneDigits = (value: string): string => value.replace(/\D/g, "");

function formatUzbek(national: string): string {
  const groups = [
    national.slice(0, 2),
    national.slice(2, 5),
    national.slice(5, 7),
    national.slice(7, 9),
  ].filter(Boolean);
  return groups.length > 0 ? `+${UZ_CODE} ${groups.join(" ")}` : `+${UZ_CODE}`;
}

/**
 * Normalises whatever was typed or pasted into the display format.
 * - Letters and punctuation are dropped.
 * - "+998…" and a pasted full "998…" number become "+998 90 123 45 67".
 * - Digits typed without a country code are taken as a local Uzbek number.
 * - A leading "+" followed by another country code stays international.
 */
export function formatPhoneInput(raw: string): string {
  const digits = phoneDigits(raw);
  const hasPlus = raw.trim().startsWith("+");

  if (!digits) return hasPlus ? "+" : "";

  if (hasPlus) {
    if (digits.startsWith(UZ_CODE)) {
      return formatUzbek(digits.slice(UZ_CODE.length, UZ_CODE.length + UZ_NATIONAL_LENGTH));
    }
    // Still typing the country code: "+9", "+99".
    if (UZ_CODE.startsWith(digits)) return `+${digits}`;
    return `+${(digits.slice(0, MAX_INTERNATIONAL_DIGITS).match(/\d{1,3}/g) ?? []).join(" ")}`;
  }

  if (digits.startsWith(UZ_CODE) && digits.length >= UZ_CODE.length + UZ_NATIONAL_LENGTH) {
    return formatUzbek(digits.slice(UZ_CODE.length, UZ_CODE.length + UZ_NATIONAL_LENGTH));
  }
  return formatUzbek(digits.slice(0, UZ_NATIONAL_LENGTH));
}

/** A complete Uzbek number has 12 digits; any other country 7–15 (E.164). */
export function isValidPhone(value: string): boolean {
  const digits = phoneDigits(value);
  if (digits.startsWith(UZ_CODE)) return digits.length === UZ_CODE.length + UZ_NATIONAL_LENGTH;
  return digits.length >= MIN_PHONE_DIGITS && digits.length <= MAX_INTERNATIONAL_DIGITS;
}

/**
 * Where the caret should land after `formatPhoneInput` rewrote the text, so
 * editing in the middle of a number does not throw the cursor to the end.
 */
export function caretAfterFormat(raw: string, caret: number, formatted: string): number {
  if (caret >= raw.length) return formatted.length;
  const digitsBefore = phoneDigits(raw.slice(0, caret)).length;
  // The mask added digits (typed "9" → "+998 9"): the caret belongs at the end.
  if (phoneDigits(formatted).length !== phoneDigits(raw).length) return formatted.length;
  if (digitsBefore === 0) return formatted.startsWith("+") ? 1 : 0;
  let seen = 0;
  for (let index = 0; index < formatted.length; index += 1) {
    if (/\d/.test(formatted.charAt(index))) seen += 1;
    if (seen === digitsBefore) return index + 1;
  }
  return formatted.length;
}
