import { NextRequest, NextResponse } from "next/server";
import { contactPayloadSchema } from "@/lib/contact-schema";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const MAX_RATE_LIMIT_ENTRIES = 1000;
const TELEGRAM_TIMEOUT_MS = 8000;

const rateLimitStore = new Map<string, RateLimitEntry>();

function pruneRateLimitStore(now: number): void {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetAt) {
      rateLimitStore.delete(key);
    }
  }
  while (rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
    const oldestKey = rateLimitStore.keys().next().value;
    if (!oldestKey) break;
    rateLimitStore.delete(oldestKey);
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now > entry.resetAt) {
    if (rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
      pruneRateLimitStore(now);
    }
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }

  entry.count += 1;
  return false;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function jsonError(error: string, status: number): NextResponse {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return jsonError("Unsupported content type", 415);
  }

  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (isRateLimited(clientIp)) {
    return jsonError("Too many requests", 429);
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonError("Invalid JSON payload", 400);
  }

  const parsed = contactPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonError("Validation failed", 400);
  }

  const { name, phone, email, topic, message, website } = parsed.data;

  // Honeypot triggered: silently acknowledge without forwarding
  if (website && website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (botToken && chatId) {
    const text = [
      "<b>Yangi murojaat — intellexgroup.uz</b>",
      "",
      `<b>Yo'nalish:</b> ${escapeHtml(topic)}`,
      `<b>Ism:</b> ${escapeHtml(name)}`,
      `<b>Telefon:</b> ${escapeHtml(phone)}`,
      `<b>Email:</b> ${email ? escapeHtml(email) : "—"}`,
      "",
      `<b>Xabar:</b>\n${escapeHtml(message)}`,
    ].join("\n");

    try {
      const tgRes = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(TELEGRAM_TIMEOUT_MS),
          body: JSON.stringify({
            chat_id: chatId,
            text,
            parse_mode: "HTML",
            disable_web_page_preview: true,
          }),
        },
      );

      if (!tgRes.ok) {
        return jsonError("Failed to deliver lead", 502);
      }
    } catch {
      return jsonError("Lead delivery timed out", 504);
    }
  } else {
    console.info("[contact-lead]", {
      topic,
      name,
      phone,
      hasEmail: Boolean(email),
      receivedAt: new Date().toISOString(),
    });
  }

  return NextResponse.json({ ok: true });
}
