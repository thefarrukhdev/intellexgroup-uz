import { z } from "zod";

export const SERVICE_TOPICS = [
  "web",
  "mobile",
  "bot",
  "crm",
  "erp",
  "automation",
  "partnership",
] as const;

export type ServiceTopic = (typeof SERVICE_TOPICS)[number];

export const contactPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "validation.name_min")
    .max(80, "validation.name_max"),
  phone: z
    .string()
    .trim()
    .min(7, "validation.phone_min")
    .max(24, "validation.phone_max")
    .regex(/^[+\d\s()-]{7,24}$/, "validation.phone_invalid"),
  email: z
    .string()
    .trim()
    .email("validation.email_invalid")
    .max(120, "validation.email_max")
    .optional()
    .or(z.literal("")),
  topic: z.enum(SERVICE_TOPICS),
  message: z
    .string()
    .trim()
    .min(10, "validation.message_min")
    .max(2000, "validation.message_max"),
  website: z.string().max(0).optional(), // Honeypot anti-spam field
});

export type ContactPayload = z.infer<typeof contactPayloadSchema>;
