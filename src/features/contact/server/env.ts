import "server-only";

import { z } from "zod";
import type { TelegramConfig } from "./telegram";

const telegramEnvSchema = z.object({
  TELEGRAM_BOT_TOKEN: z
    .string()
    .trim()
    .regex(/^\d+:[\w-]+$/),
  TELEGRAM_CHAT_ID: z
    .string()
    .trim()
    .regex(/^(-?\d+|@\w+)$/),
});

type EnvSource = Readonly<Record<string, string | undefined>>;

/**
 * Reads Telegram credentials from the environment.
 *
 * Returns `null` when the variables are missing or malformed. Only variable
 * names are ever logged, never their values.
 */
export function getTelegramConfig(env: EnvSource = process.env): TelegramConfig | null {
  const token = env.TELEGRAM_BOT_TOKEN;
  const chatId = env.TELEGRAM_CHAT_ID;
  if (!token && !chatId) return null;

  const parsed = telegramEnvSchema.safeParse({
    TELEGRAM_BOT_TOKEN: token,
    TELEGRAM_CHAT_ID: chatId,
  });

  if (!parsed.success) {
    const invalid = [...new Set(parsed.error.issues.map((issue) => String(issue.path[0])))];
    console.error(`[contact] Invalid Telegram configuration: ${invalid.join(", ")}`);
    return null;
  }

  return {
    botToken: parsed.data.TELEGRAM_BOT_TOKEN,
    chatId: parsed.data.TELEGRAM_CHAT_ID,
  };
}
