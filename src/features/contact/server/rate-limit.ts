/**
 * Fixed-window, in-memory rate limiter.
 *
 * State lives in the memory of a single server instance. On serverless or
 * multi-instance deployments every instance keeps its own counters, so the
 * effective limit is `max × instances`. Use a shared store (e.g. Redis) when a
 * strict global limit is required.
 *
 * Memory is bounded by `maxEntries`: expired windows are pruned first, then the
 * oldest tracked keys are evicted.
 */

export interface RateLimiterOptions {
  /** Window length in milliseconds. */
  windowMs: number;
  /** Requests allowed per key within one window. */
  max: number;
  /** Upper bound on tracked keys. */
  maxEntries: number;
  /** Injectable clock (ms since epoch). Defaults to `Date.now`. */
  now?: () => number;
}

export interface RateLimitResult {
  limited: boolean;
  /** Seconds until the window resets; `0` when the request is allowed. */
  retryAfterSeconds: number;
}

export interface RateLimiter {
  hit(key: string): RateLimitResult;
}

interface WindowEntry {
  count: number;
  resetAt: number;
}

function assertPositiveInteger(name: string, value: number): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError(`createRateLimiter: "${name}" must be a positive integer`);
  }
}

export function createRateLimiter({
  windowMs,
  max,
  maxEntries,
  now = Date.now,
}: RateLimiterOptions): RateLimiter {
  assertPositiveInteger("windowMs", windowMs);
  assertPositiveInteger("max", max);
  assertPositiveInteger("maxEntries", maxEntries);

  // Map preserves insertion order, so the first key is always the oldest window.
  const entries = new Map<string, WindowEntry>();

  function makeRoom(at: number): void {
    for (const [key, entry] of entries) {
      if (at >= entry.resetAt) entries.delete(key);
    }
    while (entries.size >= maxEntries) {
      const oldest = entries.keys().next();
      if (oldest.done) break;
      entries.delete(oldest.value);
    }
  }

  return {
    hit(key) {
      const at = now();
      const entry = entries.get(key);

      if (!entry || at >= entry.resetAt) {
        // Re-insert so a fresh window moves to the end of the eviction order.
        entries.delete(key);
        if (entries.size >= maxEntries) makeRoom(at);
        entries.set(key, { count: 1, resetAt: at + windowMs });
        return { limited: false, retryAfterSeconds: 0 };
      }

      if (entry.count >= max) {
        return {
          limited: true,
          retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - at) / 1000)),
        };
      }

      entry.count += 1;
      return { limited: false, retryAfterSeconds: 0 };
    },
  };
}
