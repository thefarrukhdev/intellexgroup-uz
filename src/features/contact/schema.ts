import { z } from "zod";
import { SERVICE_IDS } from "@/content/services";
import { isValidPhone } from "@/features/contact/phone";

/** Every service is a valid topic, plus general partnership enquiries. */
export const SERVICE_TOPICS = [...SERVICE_IDS, "partnership"] as const;

export type ServiceTopic = (typeof SERVICE_TOPICS)[number];

/**
 * Zod issue messages are these codes; the form maps them to localized text
 * under `ContactModal.validation.<code>`.
 */
const VALIDATION_CODES = [
  "name_min",
  "name_max",
  "phone_min",
  "phone_max",
  "phone_invalid",
  "email_invalid",
  "email_max",
  "message_min",
  "message_max",
] as const;

export type ValidationCode = (typeof VALIDATION_CODES)[number];

export function isValidationCode(value: unknown): value is ValidationCode {
  return typeof value === "string" && (VALIDATION_CODES as readonly string[]).includes(value);
}

const code = (value: ValidationCode) => value;

/** Longest message accepted (shared by the form and the server schema). */
export const MESSAGE_MAX_LENGTH = 2000;

export const contactPayloadSchema = z.object({
  name: z.string().trim().min(2, code("name_min")).max(80, code("name_max")),
  phone: z
    .string()
    .trim()
    .min(7, code("phone_min"))
    .max(24, code("phone_max"))
    .regex(/^[+\d\s()-]{7,24}$/, code("phone_invalid"))
    .refine(isValidPhone, code("phone_invalid")),
  email: z
    .string()
    .trim()
    .email(code("email_invalid"))
    .max(120, code("email_max"))
    .optional()
    .or(z.literal("")),
  topic: z.enum(SERVICE_TOPICS),
  message: z
    .string()
    .trim()
    .min(10, code("message_min"))
    .max(MESSAGE_MAX_LENGTH, code("message_max")),
  website: z.string().max(0).optional(), // Honeypot anti-spam field
});

export type ContactPayload = z.infer<typeof contactPayloadSchema>;
