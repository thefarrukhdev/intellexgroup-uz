import { resolveTrustedIpHeader } from "@/features/contact/server/client-ip";
import { getTelegramConfig } from "@/features/contact/server/env";
import { handleContactRequest } from "@/features/contact/server/handle-contact";
import { createRateLimiter } from "@/features/contact/server/rate-limit";
import { sendTelegramMessage } from "@/features/contact/server/telegram";

const TELEGRAM_TIMEOUT_MS = 8_000;

// Per-instance limiter: serverless instances do not share this state.
const limiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  maxEntries: 1_000,
});

const trustedIpHeader = resolveTrustedIpHeader(process.env);

export async function POST(request: Request): Promise<Response> {
  return handleContactRequest(request, {
    limiter,
    getTelegramConfig,
    sendMessage: (config, text) =>
      sendTelegramMessage(config, text, { timeoutMs: TELEGRAM_TIMEOUT_MS }),
    isProduction: process.env.NODE_ENV === "production",
    trustedIpHeader,
  });
}
