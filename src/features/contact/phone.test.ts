import { describe, expect, it } from "vitest";
import {
  caretAfterFormat,
  formatPhoneInput,
  isValidPhone,
  phoneDigits,
} from "@/features/contact/phone";

describe("formatPhoneInput", () => {
  it.each([
    ["", ""],
    ["abc", ""],
    ["+", "+"],
    ["9", "+998 9"],
    ["90", "+998 90"],
    ["901234567", "+998 90 123 45 67"],
    ["+998 90 123 45 67", "+998 90 123 45 67"],
    ["+998901234567", "+998 90 123 45 67"],
    ["998901234567", "+998 90 123 45 67"],
    ["+998 (90) 123-45-67", "+998 90 123 45 67"],
    ["+99890123456799999", "+998 90 123 45 67"],
    ["+998 90 12a3", "+998 90 123"],
    ["+99", "+99"],
    ["+998", "+998"],
    ["+7 912 345 67 89", "+791 234 567 89"],
  ])("%j → %j", (raw, expected) => {
    expect(formatPhoneInput(raw)).toBe(expected);
  });

  it("never accepts more than 15 international digits", () => {
    expect(phoneDigits(formatPhoneInput("+7123456789012345678"))).toHaveLength(15);
  });

  it("is idempotent", () => {
    for (const raw of ["901234567", "+998 90 123", "+7 912 345 67 89", "+9"]) {
      const once = formatPhoneInput(raw);
      expect(formatPhoneInput(once)).toBe(once);
    }
  });

  it("lets the country code be deleted one character at a time", () => {
    expect(formatPhoneInput("+998 ")).toBe("+998");
    expect(formatPhoneInput("+99")).toBe("+99");
    expect(formatPhoneInput("+")).toBe("+");
    expect(formatPhoneInput("")).toBe("");
  });
});

describe("isValidPhone", () => {
  it.each([
    ["+998 90 123 45 67", true],
    ["+998 (90) 123-45-67", true],
    ["+998 90 123 45", false],
    ["+998 90 123 45 678", false],
    ["+7 912 345 67 89", true],
    ["123456", false],
    ["", false],
  ])("%j → %s", (value, expected) => {
    expect(isValidPhone(value)).toBe(expected);
  });
});

describe("caretAfterFormat", () => {
  it("keeps the caret at the end when typing at the end", () => {
    const raw = "+998 90 1";
    expect(caretAfterFormat(raw, raw.length, formatPhoneInput(raw))).toBe(raw.length);
  });

  it("keeps the caret after the same digit when the mask moves spaces around", () => {
    const raw = "+9989 0 123 45 67";
    const formatted = formatPhoneInput(raw);
    expect(formatted).toBe("+998 90 123 45 67");
    // Caret sat right after the "9" that follows the country code.
    expect(caretAfterFormat(raw, 5, formatted)).toBe(6);
  });

  it("moves to the end when the mask adds the country code", () => {
    expect(caretAfterFormat("9", 1, "+998 9")).toBe(6);
  });
});
