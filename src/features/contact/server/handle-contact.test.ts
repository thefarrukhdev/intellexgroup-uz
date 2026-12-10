import { describe, expect, it, vi } from "vitest";
import type { TrustedIpHeader } from "./client-ip";
import type { RateLimiter } from "./rate-limit";
import type { TelegramConfig, TelegramSendResult } from "./telegram";

vi.mock("server-only", () => ({}));

const { handleContactRequest, MAX_BODY_BYTES } = await import("./handle-contact");
const { formatLeadMessage } = await import("./telegram");

const config: TelegramConfig = { botToken: "123:abc", chatId: "-100" };

const validBody = {
  name: "Aziz Karimov",
  phone: "+998 90 123 45 67",
  email: "aziz@example.com",
  topic: "web",
  message: "We need a corporate website.",
};

function makeRequest(body: unknown, init: { contentType?: string; raw?: string } = {}): Request {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: {
      "content-type": init.contentType ?? "application/json",
      "x-real-ip": "10.0.0.1",
    },
    body: init.raw ?? JSON.stringify(body),
  });
}

function setup(
  overrides: {
    limited?: boolean;
    config?: TelegramConfig | null;
    result?: TelegramSendResult;
    isProduction?: boolean;
  } = {},
) {
  const limiter: RateLimiter = {
    hit: vi.fn(() =>
      overrides.limited
        ? { limited: true, retryAfterSeconds: 42 }
        : { limited: false, retryAfterSeconds: 0 },
    ),
  };
  const sendMessage = vi.fn(async () => overrides.result ?? ({ ok: true } as const));
  const logger = { info: vi.fn(), error: vi.fn() };
  const deps = {
    limiter,
    getTelegramConfig: () => (overrides.config === undefined ? config : overrides.config),
    sendMessage,
    isProduction: overrides.isProduction ?? true,
    trustedIpHeader: "x-real-ip" as TrustedIpHeader,
    now: () => new Date("2026-01-01T00:00:00.000Z"),
    logger,
  };
  return { deps, limiter, sendMessage, logger };
}

async function call(request: Request, deps: ReturnType<typeof setup>["deps"]) {
  const response = await handleContactRequest(request, deps);
  return { response, body: (await response.json()) as unknown };
}

describe("handleContactRequest", () => {
  it("returns 415 for non-JSON content types without touching the limiter", async () => {
    const { deps, limiter } = setup();
    const { response, body } = await call(
      makeRequest(validBody, { contentType: "text/plain" }),
      deps,
    );
    expect(response.status).toBe(415);
    expect(body).toEqual({ ok: false, error: "Unsupported content type" });
    expect(limiter.hit).not.toHaveBeenCalled();
  });

  it("accepts JSON content types with parameters", async () => {
    const { deps } = setup();
    const { response } = await call(
      makeRequest(validBody, { contentType: "application/json; charset=utf-8" }),
      deps,
    );
    expect(response.status).toBe(200);
  });

  it("returns 429 with Retry-After when limited, keyed by client IP", async () => {
    const { deps, limiter, sendMessage } = setup({ limited: true });
    const { response, body } = await call(makeRequest(validBody), deps);
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("42");
    expect(body).toEqual({ ok: false, error: "Too many requests" });
    expect(limiter.hit).toHaveBeenCalledWith("10.0.0.1");
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("returns 400 for invalid JSON", async () => {
    const { deps } = setup();
    const { response, body } = await call(makeRequest(null, { raw: "{not json" }), deps);
    expect(response.status).toBe(400);
    expect(body).toEqual({ ok: false, error: "Invalid JSON payload" });
  });

  it("returns 400 for validation failures", async () => {
    const { deps, sendMessage } = setup();
    const { response, body } = await call(makeRequest({ ...validBody, phone: "abc" }), deps);
    expect(response.status).toBe(400);
    expect(body).toEqual({ ok: false, error: "Validation failed" });
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("acknowledges a filled honeypot without sending", async () => {
    const { deps, sendMessage } = setup();
    const { response, body } = await call(
      makeRequest({ ...validBody, website: "spam.example" }),
      deps,
    );
    expect(response.status).toBe(200);
    expect(body).toEqual({ ok: true });
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("returns 503 in production when Telegram is not configured, logging no PII", async () => {
    const { deps, sendMessage, logger } = setup({ config: null, isProduction: true });
    const { response, body } = await call(makeRequest(validBody), deps);
    expect(response.status).toBe(503);
    expect(body).toEqual({ ok: false, error: "Lead delivery is not configured" });
    expect(sendMessage).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledOnce();
    const logged = JSON.stringify(logger.error.mock.calls);
    for (const pii of [validBody.name, validBody.phone, validBody.email, validBody.message]) {
      expect(logged).not.toContain(pii);
    }
  });

  it("returns 200 in development when unconfigured, logging only metadata", async () => {
    const { deps, sendMessage, logger } = setup({ config: null, isProduction: false });
    const { response, body } = await call(makeRequest(validBody), deps);
    expect(response.status).toBe(200);
    expect(body).toEqual({ ok: true });
    expect(sendMessage).not.toHaveBeenCalled();
    expect(logger.info).toHaveBeenCalledWith(expect.any(String), {
      topic: "web",
      hasEmail: true,
      receivedAt: "2026-01-01T00:00:00.000Z",
    });
  });

  it("returns 502 when Telegram responds with an error", async () => {
    const { deps } = setup({ result: { ok: false, reason: "http" } });
    const { response, body } = await call(makeRequest(validBody), deps);
    expect(response.status).toBe(502);
    expect(body).toEqual({ ok: false, error: "Failed to deliver lead" });
  });

  it("returns 504 when delivery times out", async () => {
    const { deps } = setup({ result: { ok: false, reason: "timeout" } });
    const { response, body } = await call(makeRequest(validBody), deps);
    expect(response.status).toBe(504);
    expect(body).toEqual({ ok: false, error: "Lead delivery timed out" });
  });

  it("returns 502 when the provider is unreachable", async () => {
    const { deps } = setup({ result: { ok: false, reason: "network" } });
    const { response, body } = await call(makeRequest(validBody), deps);
    expect(response.status).toBe(502);
    expect(body).toEqual({ ok: false, error: "Failed to reach delivery provider" });
  });

  it("rejects bodies over the size cap with 413 before parsing", async () => {
    const { deps, sendMessage } = setup();
    const raw = JSON.stringify({ ...validBody, message: "x".repeat(MAX_BODY_BYTES) });
    const { response } = await call(makeRequest(null, { raw }), deps);
    expect(response.status).toBe(413);
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it("rejects an oversized declared content-length with 413", async () => {
    const { deps } = setup();
    const request = new Request("http://localhost/api/contact", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "content-length": String(MAX_BODY_BYTES + 1),
      },
      body: JSON.stringify(validBody),
    });
    const { response } = await call(request, deps);
    expect(response.status).toBe(413);
  });

  it("keys the rate limit on the trusted header only", async () => {
    const { deps, limiter } = setup();
    await call(makeRequest(validBody), { ...deps, trustedIpHeader: "x-forwarded-for" });
    expect(limiter.hit).toHaveBeenCalledWith("unknown");
  });

  it("sends the formatted lead once on the happy path", async () => {
    const { deps, sendMessage } = setup();
    const { response, body } = await call(makeRequest(validBody), deps);
    expect(response.status).toBe(200);
    expect(body).toEqual({ ok: true });
    expect(sendMessage).toHaveBeenCalledOnce();
    expect(sendMessage).toHaveBeenCalledWith(
      config,
      formatLeadMessage({ ...validBody, topic: "web" }),
    );
  });
});
