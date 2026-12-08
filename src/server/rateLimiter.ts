export interface RateLimitCheck {
  allowed: boolean;
  retryAfterSec: number;
}

/**
 * In-memory sliding-window rate limiter keyed by user UID or IP.
 */
export function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  return function isAllowed(key: string): RateLimitCheck {
    const now = Date.now();
    const cutoff = now - windowMs;
    const timestamps = (hits.get(key) || []).filter((t) => t > cutoff);

    if (timestamps.length >= maxRequests) {
      const oldest = timestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      hits.set(key, timestamps);
      return { allowed: false, retryAfterSec };
    }

    timestamps.push(now);
    hits.set(key, timestamps);
    return { allowed: true, retryAfterSec: 0 };
  };
}
