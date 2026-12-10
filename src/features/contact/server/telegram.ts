import "server-only";

import type { ContactPayload } from "../schema";

export interface TelegramConfig {
  botToken: string;
  chatId: string;
}

export type TelegramSendResult =
  { ok: true } | { ok: false; reason: "http" | "timeout" | "network" };

export interface SendTelegramOptions {
  timeoutMs: number;
  fetchImpl?: typeof fetch;
}

const TELEGRAM_API_ORIGIN = "https://api.telegram.org";

const HTML_ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escapes text for Telegram's `parse_mode: "HTML"`. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

/** Builds the Telegram notification body for a lead. All user input is escaped. */
export function formatLeadMessage(payload: ContactPayload): string {
  const { topic, name, phone, email, message } = payload;
  return [
    "<b>Yangi murojaat — intellexgroup.uz</b>",
    "",
    `<b>Yo'nalish:</b> ${escapeHtml(topic)}`,
    `<b>Ism:</b> ${escapeHtml(name)}`,
    `<b>Telefon:</b> ${escapeHtml(phone)}`,
    `<b>Email:</b> ${email ? escapeHtml(email) : "—"}`,
    "",
    `<b>Xabar:</b>\n${escapeHtml(message)}`,
  ].join("\n");
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
}

/** Sends an HTML message via the Telegram Bot API. Never throws. */
export async function sendTelegramMessage(
  config: TelegramConfig,
  text: string,
  { timeoutMs, fetchImpl = fetch }: SendTelegramOptions,
): Promise<TelegramSendResult> {
  try {
    const response = await fetchImpl(`${TELEGRAM_API_ORIGIN}/bot${config.botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        chat_id: config.chatId,
        text,
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
      }),
    });
    // Release the connection; the body is not needed.
    await response.body?.cancel().catch(() => undefined);
    return response.ok ? { ok: true } : { ok: false, reason: "http" };
  } catch (error) {
    return { ok: false, reason: isAbortError(error) ? "timeout" : "network" };
  }
}
