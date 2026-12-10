export const UNKNOWN_CLIENT = "unknown";

/** Header whose value the deployment's edge proxy sets and clients cannot forge. */
export type TrustedIpHeader = "x-real-ip" | "x-forwarded-for";

/**
 * Picks the trusted client-IP header for this deployment.
 *
 * - On Vercel the edge overwrites `x-real-ip`, so it is trustworthy.
 * - Elsewhere set `TRUSTED_IP_HEADER` to whatever your proxy overwrites.
 *   Without a proxy that strips client-sent values, any header-based key is
 *   spoofable and the rate limit is best-effort only.
 */
export function resolveTrustedIpHeader(env: Record<string, string | undefined>): TrustedIpHeader {
  const configured = env.TRUSTED_IP_HEADER?.trim().toLowerCase();
  if (configured === "x-real-ip" || configured === "x-forwarded-for") return configured;
  return env.VERCEL ? "x-real-ip" : "x-forwarded-for";
}

/** Rate-limit key from the single trusted header; first hop for `x-forwarded-for`. */
export function getClientKey(headers: Headers, trusted: TrustedIpHeader): string {
  const raw = headers.get(trusted);
  const value = trusted === "x-forwarded-for" ? raw?.split(",")[0] : raw;
  return value?.trim() || UNKNOWN_CLIENT;
}
