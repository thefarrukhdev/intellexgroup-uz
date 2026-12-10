import { contactPayloadSchema } from "../schema";
import { getClientKey, type TrustedIpHeader } from "./client-ip";
import type { RateLimiter } from "./rate-limit";
import { formatLeadMessage, type TelegramConfig, type TelegramSendResult } from "./telegram";

export interface ContactHandlerDeps {
  limiter: RateLimiter;
  getTelegramConfig: () => TelegramConfig | null;
  sendMessage: (config: TelegramConfig, text: string) => Promise<TelegramSendResult>;
  isProduction: boolean;
  /** Header the edge proxy guarantees for the client address. */
  trustedIpHeader: TrustedIpHeader;
  /** Injectable clock for log timestamps. */
  now?: () => Date;
  logger?: Pick<Console, "info" | "error">;
}

/** Generous for the form (≤ ~2.3 KB of fields) while refusing large bodies before parsing. */
export const MAX_BODY_BYTES = 16 * 1024;

type ContactResponseBody = { ok: true } | { ok: false; error: string };

function json(body: ContactResponseBody, status = 200, headers?: HeadersInit): Response {
  return Response.json(body, { status, headers });
}

function fail(error: string, status: number, headers?: HeadersInit): Response {
  return json({ ok: false, error }, status, headers);
}

function isJsonContentType(value: string | null): boolean {
  const mediaType = value?.split(";")[0]?.trim().toLowerCase();
  return mediaType === "application/json" || Boolean(mediaType?.endsWith("+json"));
}

/**
 * Reads the body with a hard size cap. `content-length` is checked first (cheap
 * rejection), then the actual text, since the header can be absent or wrong.
 */
async function readBoundedJson(
  request: Request,
): Promise<{ ok: true; value: unknown } | { ok: false; status: 400 | 413 }> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return { ok: false, status: 413 };

  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) return { ok: false, status: 413 };

  try {
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, status: 400 };
  }
}

/** A filled honeypot means a bot; checked on the raw body so it never reaches validation. */
function isHoneypotFilled(body: unknown): boolean {
  if (typeof body !== "object" || body === null || !("website" in body)) return false;
  const { website } = body;
  return typeof website === "string" && website.trim().length > 0;
}

/**
 * Orchestrates a contact-form submission: content-type guard, rate limit,
 * parsing, honeypot, validation and lead delivery.
 */
export async function handleContactRequest(
  request: Request,
  deps: ContactHandlerDeps,
): Promise<Response> {
  const { limiter, isProduction, now = () => new Date(), logger = console } = deps;

  if (!isJsonContentType(request.headers.get("content-type"))) {
    return fail("Unsupported content type", 415);
  }

  const rate = limiter.hit(getClientKey(request.headers, deps.trustedIpHeader));
  if (rate.limited) {
    return fail("Too many requests", 429, { "Retry-After": String(rate.retryAfterSeconds) });
  }

  const body = await readBoundedJson(request);
  if (!body.ok) {
    return body.status === 413 ? fail("Payload too large", 413) : fail("Invalid JSON payload", 400);
  }
  const rawBody = body.value;

  if (isHoneypotFilled(rawBody)) {
    return json({ ok: true });
  }

  const parsed = contactPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return fail("Validation failed", 400);
  }
  const payload = parsed.data;

  const config = deps.getTelegramConfig();
  if (!config) {
    if (isProduction) {
      logger.error("[contact] Lead delivery is not configured; lead was rejected");
      return fail("Lead delivery is not configured", 503);
    }
    logger.info("[contact] Telegram not configured; lead not delivered", {
      topic: payload.topic,
      hasEmail: Boolean(payload.email),
      receivedAt: now().toISOString(),
    });
    return json({ ok: true });
  }

  const result = await deps.sendMessage(config, formatLeadMessage(payload));
  if (result.ok) {
    return json({ ok: true });
  }

  logger.error(`[contact] Telegram delivery failed: ${result.reason}`);
  switch (result.reason) {
    case "timeout":
      return fail("Lead delivery timed out", 504);
    case "network":
      return fail("Failed to reach delivery provider", 502);
    case "http":
      return fail("Failed to deliver lead", 502);
  }
}
